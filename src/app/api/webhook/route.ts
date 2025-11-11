import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { PLAN_DEFINITIONS } from "@/lib/plans";
import { registerLicense } from "@/lib/backend-client";

const stripeSecret = process.env.STRIPE_SECRET;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

if (!stripeSecret) {
  throw new Error("STRIPE_SECRET manquant – impossible d'initialiser Stripe.");
}

const stripe = new Stripe(stripeSecret, {
  apiVersion: "2024-06-20",
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const planByProductId = PLAN_DEFINITIONS.reduce<Record<string, string>>(
  (acc, plan) => {
    acc[plan.stripeProductId] = plan.tier;
    return acc;
  },
  {}
);

function mapSubscriptionStatus(
  status: Stripe.Subscription.Status | undefined
): string {
  switch (status) {
    case "active":
    case "trialing":
      return "active";
    case "past_due":
    case "incomplete":
    case "incomplete_expired":
      return "past_due";
    case "unpaid":
      return "suspended";
    case "canceled":
      return "cancelled";
    default:
      return "pending";
  }
}

async function syncLicenseFromSubscription(
  subscription: Stripe.Subscription,
  fallbackProfileId?: string
) {
  const profileId =
    subscription.metadata?.profile_id ||
    subscription.metadata?.supabase_profile_id ||
    fallbackProfileId;

  if (!profileId) {
    console.warn(
      "[Stripe webhook] Aucun profile_id trouvé pour la souscription",
      subscription.id
    );
    return;
  }

  const productId = subscription.items.data[0]?.price?.product;
  const planTier =
    subscription.metadata?.plan_tier ||
    (typeof productId === "string" ? planByProductId[productId] : undefined);

  if (!planTier) {
    console.warn(
      "[Stripe webhook] Impossible de déterminer le plan pour la souscription",
      subscription.id
    );
    return;
  }

  const expiresAt = subscription.current_period_end
    ? new Date(subscription.current_period_end * 1000).toISOString()
    : undefined;

  await registerLicense({
    profile_id: profileId,
    plan_tier: planTier,
    status: mapSubscriptionStatus(subscription.status),
    expires_at: expiresAt,
    stripe_customer_id:
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer?.id,
  });
}

async function handleCheckoutSession(session: Stripe.Checkout.Session) {
  if (!session.subscription) {
    console.warn(
      "[Stripe webhook] Session terminée sans subscription",
      session.id
    );
    return;
  }

  const subscription =
    typeof session.subscription === "string"
      ? await stripe.subscriptions.retrieve(session.subscription)
      : session.subscription;

  await syncLicenseFromSubscription(
    subscription,
    session.metadata?.profile_id || session.metadata?.supabase_profile_id
  );
}

export async function POST(request: NextRequest) {
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET manquant." },
      { status: 500 }
    );
  }

  const signature = headers().get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Stripe-Signature manquante." },
      { status: 400 }
    );
  }

  const body = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Signature Stripe invalide";
    console.error("[Stripe webhook] constructEvent error:", message);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSession(event.data.object as Stripe.Checkout.Session);
        break;
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncLicenseFromSubscription(
          event.data.object as Stripe.Subscription
        );
        break;
      default:
        // Pas d'action pour les autres événements
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Stripe webhook] handler error:", error);
    const message =
      error instanceof Error ? error.message : "Erreur interne webhook";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

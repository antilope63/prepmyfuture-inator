import { PLAN_DEFINITION_MAP, PlanTier } from "@/lib/plans";
import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripeSecret = process.env.STRIPE_SECRET;

if (!stripeSecret) {
  throw new Error(
    "STRIPE_SECRET est manquant dans les variables d'environnement."
  );
}

const stripe = new Stripe(stripeSecret, {
  apiVersion: "2024-06-20",
});

const priceCache = new Map<string, string>();

const getSiteUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
};

async function resolvePriceId(productId: string) {
  if (priceCache.has(productId)) {
    return priceCache.get(productId)!;
  }

  const product = await stripe.products.retrieve(productId);
  if (product.default_price && typeof product.default_price === "string") {
    priceCache.set(productId, product.default_price);
    return product.default_price;
  }

  const prices = await stripe.prices.list({
    product: productId,
    active: true,
    limit: 1,
  });

  if (!prices.data.length) {
    throw new Error(`Aucun prix actif trouvé pour le produit ${productId}`);
  }

  const priceId = prices.data[0].id;
  priceCache.set(productId, priceId);
  return priceId;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      planTier,
      stripeCustomerId,
      customerEmail,
      successUrl,
      cancelUrl,
      profileId,
    } = body;

    if (!planTier || !customerEmail) {
      return NextResponse.json(
        { error: "planTier et customerEmail sont requis." },
        { status: 400 }
      );
    }

    const plan = PLAN_DEFINITION_MAP[planTier as PlanTier];
    if (!plan) {
      return NextResponse.json(
        { error: "Ce plan n'existe pas." },
        { status: 400 }
      );
    }

    const priceId = await resolvePriceId(plan.stripeProductId);

    let customerId = stripeCustomerId;

    if (!customerId) {
      const existingCustomers = await stripe.customers.list({
        email: customerEmail,
        limit: 1,
      });

      if (existingCustomers.data.length) {
        customerId = existingCustomers.data[0].id;
      } else {
        const newCustomer = await stripe.customers.create({
          email: customerEmail,
          metadata: {
            plan_tier: plan.tier,
          },
        });
        customerId = newCustomer.id;
      }
    }

    const metadata: Record<string, string> = {
      plan_tier: plan.tier,
    };

    if (profileId) {
      metadata.profile_id = profileId;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl ?? `${getSiteUrl()}/payment?status=success`,
      cancel_url: cancelUrl ?? `${getSiteUrl()}/payment?status=cancel`,
      metadata,
      subscription_data: {
        metadata,
      },
      allow_promotion_codes: true,
      automatic_tax: { enabled: false },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[Stripe] create-checkout-session error:", error);
    return NextResponse.json(
      { error: "Impossible de créer la session de paiement Stripe." },
      { status: 500 }
    );
  }
}

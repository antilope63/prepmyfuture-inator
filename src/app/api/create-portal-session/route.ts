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

const getSiteUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { stripeCustomerId, userEmail, return_url } = body;

    if (!stripeCustomerId && !userEmail) {
      return NextResponse.json(
        {
          error:
            "stripeCustomerId ou userEmail doit être fourni pour ouvrir le portail.",
        },
        { status: 400 }
      );
    }

    let customerId = stripeCustomerId as string | undefined;

    if (!customerId && userEmail) {
      const existingCustomers = await stripe.customers.list({
        email: userEmail,
        limit: 1,
      });

      if (!existingCustomers.data.length) {
        return NextResponse.json(
          { error: "Client Stripe introuvable pour cet email." },
          { status: 404 }
        );
      }
      customerId = existingCustomers.data[0].id;
    }

    if (!customerId) {
      return NextResponse.json(
        { error: "Impossible de déterminer le client Stripe." },
        { status: 400 }
      );
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: return_url ?? `${getSiteUrl()}/profil`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[Stripe] create-portal-session error:", error);
    return NextResponse.json(
      { error: "Impossible d'ouvrir le portail client Stripe." },
      { status: 500 }
    );
  }
}

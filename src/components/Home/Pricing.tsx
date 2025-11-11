"use client";

import PriceCard from "@/components/Individuals/PriceCard";
import { PLAN_DEFINITIONS, PlanDefinition } from "@/lib/plans";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type StoredAbonnement =
  | {
      plan_tier?: string;
      status?: string;
      request_quota?: number;
    }
  | {
      type_contrat: string;
      reccurence: string;
      date_debut?: string;
      date_expiration?: string;
    };

export default function Pricing() {
  const [userAbonnement, setUserAbonnement] = useState<StoredAbonnement | null>(
    null
  );
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);

  useEffect(() => {
    const storedAbonnement = localStorage.getItem("abonnement");
    if (!storedAbonnement) return;

    try {
      const abonnement = JSON.parse(storedAbonnement);
      setUserAbonnement(abonnement);
    } catch (error) {
      console.warn("Impossible de parser les données d'abonnement:", error);
    }
  }, []);

  const currentPlanTier =
    (userAbonnement &&
      "plan_tier" in userAbonnement &&
      userAbonnement.plan_tier) ||
    (userAbonnement &&
      "type_contrat" in userAbonnement &&
      userAbonnement.type_contrat !== "free"
        ? userAbonnement.type_contrat
        : null);

  const handlePlanSelect = async (plan: PlanDefinition) => {
    if (pendingPlan) return;

    const authToken = localStorage.getItem("authToken");
    const userEmail = localStorage.getItem("userEmail");
    const profileId =
      localStorage.getItem("profile_id") ||
      localStorage.getItem("supabase_profile_id") ||
      localStorage.getItem("userId") ||
      undefined;

    if (!authToken || !userEmail) {
      toast.error("Connectez-vous pour souscrire à un abonnement.");
      return;
    }

    const stripeCustomerId =
      localStorage.getItem("stripe_customer_id") ||
      localStorage.getItem("stripeCustomerId") ||
      undefined;

    setPendingPlan(plan.tier);
    const toastId = toast.loading("Création de la session de paiement…");

    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planTier: plan.tier,
          customerEmail: userEmail,
          stripeCustomerId,
          profileId,
        }),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(
          errorPayload.error || "Erreur lors de la création de la session"
        );
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("URL de paiement introuvable");
      }
    } catch (error) {
      console.error("Erreur Stripe:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible de démarrer le paiement"
      );
    } finally {
      setPendingPlan(null);
      toast.dismiss(toastId);
    }
  };

  return (
    <section className="flex flex-col w-full max-w-5xl px-4 mt-16 sm:mt-24 md:mt-36 mb-12 sm:mb-24">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold w-full mb-3 text-center sm:text-left">
        Choisissez votre plan Prep Extension
      </h2>
      <p className="text-gray-500 mb-8 text-center sm:text-left">
        Licences gérées via Stripe. Sans engagement, upgrade/downgrade quand
        vous voulez.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        {PLAN_DEFINITIONS.map((plan) => (
          <PriceCard
            key={plan.tier}
            plan={plan}
            currentPlanTier={currentPlanTier}
            onSelect={handlePlanSelect}
            isLoading={pendingPlan === plan.tier}
          />
        ))}
      </div>
    </section>
  );
}

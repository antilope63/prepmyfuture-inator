"use client";

import PriceCard from "@/components/Individuals/PriceCard";
import Tag from "@/components/Individuals/Tag";
import { useEffect, useState } from "react";

export default function Pricing() {
  const [userAbonnement, setUserAbonnement] = useState<{
    type_contrat: string;
    date_debut: string;
    date_expiration: string;
    reccurence: string;
  } | null>(null);

  useEffect(() => {
    const storedAbonnement = localStorage.getItem("abonnement");
    if (storedAbonnement) {
      const abonnement = JSON.parse(storedAbonnement);
      setUserAbonnement(abonnement);
    }
  }, []);

  // Déterminer le type d'abonnement actuel
  const getCurrentPlanType = () => {
    if (!userAbonnement) return false;

    if (userAbonnement.type_contrat === "free") {
      return "free";
    } else if (userAbonnement.type_contrat === "pro") {
      // Convertir la récurrence de l'API en valeur pour le composant
      switch (userAbonnement.reccurence) {
        case "mensuel":
          return "monthly";
        case "quadrimensuel":
          return "quarterly";
        case "annuel":
          return "yearly";
        default:
          return "pro"; // Valeur par défaut si la récurrence n'est pas reconnue
      }
    }

    return false;
  };

  const currentPlanType = getCurrentPlanType();

  return (
    <section className="flex flex-col w-full max-w-[900px] px-4 mt-16 sm:mt-24 md:mt-36 mb-12 sm:mb-24">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold w-full mb-4 sm:mb-8 flex flex-wrap items-center gap-2 text-center sm:text-left">
        Passez à la version <Tag text="Pro" size="large" />
      </h2>
      <div className="flex justify-center gap-4 sm:gap-8 items-stretch flex-col md:flex-row">
        <PriceCard
          title="Basique"
          price={0}
          features={[
            "Accès à la détection de potentielles fautes",
            "Accès au support non prioritaire",
          ]}
          currentPlanType={currentPlanType === "free" ? "free" : false}
          userAbonnement={userAbonnement}
        />
        <PriceCard
          title="Pro"
          price={4.99}
          isPopular={true}
          isPro={true}
          showPeriodSelect={true}
          features={[
            "Toutes les fonctionnalités gratuites",
            "Détection des phrases fausses",
            "Détection des phrases justes",
            "Support prioritaire",
          ]}
          currentPlanType={
            currentPlanType === "monthly" ||
            currentPlanType === "quarterly" ||
            currentPlanType === "yearly"
              ? currentPlanType
              : false
          }
          userAbonnement={userAbonnement}
        />
      </div>
    </section>
  );
}

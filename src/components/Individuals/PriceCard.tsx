"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Tag from "./Tag";
import { BrowserTabs } from "@/components/BrowserTabs/BrowserTabs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface PriceCardProps {
  title: string;
  price: number;
  isPopular?: boolean;
  isPro?: boolean;
  features: string[];
  buttonText?: string;
  showPeriodSelect?: boolean;
  isCurrentPlan?: boolean;
  currentPlanType?: string | boolean;
  userAbonnement?: {
    type_contrat: string;
    date_expiration: string;
    reccurence?: string;
  } | null;
}

interface PeriodOption {
  label: string;
  value: string;
  pricePerMonth: number;
  totalPrice: number;
  duration: number;
  priceId: string;
}

const periodOptions: PeriodOption[] = [
  {
    label: "Mensuel",
    value: "monthly",
    pricePerMonth: 4,
    totalPrice: 4,
    duration: 1,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_MONTHLY || "",
  },
  {
    label: "4 mois",
    value: "quarterly",
    pricePerMonth: 3.25,
    totalPrice: 13,
    duration: 4,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_QUARTERLY || "",
  },
  {
    label: "Annuel",
    value: "yearly",
    pricePerMonth: 3,
    totalPrice: 36,
    duration: 12,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_YEARLY || "",
  },
];

export default function PriceCard({
  title,
  isPopular = false,
  isPro = false,
  features,
  buttonText = "Commencer",
  showPeriodSelect = false,
  userAbonnement,
  isCurrentPlan,
  currentPlanType = false,
}: PriceCardProps) {
  const [selectedPeriod, setSelectedPeriod] = React.useState<PeriodOption>(
    () => {
      if (userAbonnement?.reccurence) {
        return (
          periodOptions.find((p) => p.value === userAbonnement.reccurence) ||
          periodOptions[0]
        );
      }
      return periodOptions[0];
    }
  );
  const router = useRouter();

  const isPlanActive = currentPlanType !== false || isCurrentPlan;

  const isSelectedPeriodActive = currentPlanType === selectedPeriod.value;

  const getButtonText = () => {
    if (!isPro) return buttonText;
    if (!isPlanActive) return buttonText;
    if (isSelectedPeriodActive) return "Plan actuel";
    return "Modifier l'abonnement";
  };

  const handleButtonClick = async () => {
    // Afficher le message que la solution de paiement arrive bientôt
    // toast.info("La solution de paiement arrive bientôt", {
    //   description:
    //     "Notre solution de paiement est prête, mais l'extension n'est pas encore finalisée. Merci de votre patience !",
    //   duration: 5000,
    // });

    // /*
    if (isPro) {
      if (isPlanActive) {
        let userEmail, authToken;

        try {
          userEmail = localStorage.getItem("userEmail");
          authToken = localStorage.getItem("authToken");
        } catch (error) {
          console.error("Erreur d'accès au localStorage:", error);
          toast.error("Impossible d'accéder aux informations de session");
          return;
        }

        if (!userEmail || !authToken) {
          toast.error("Vous devez être connecté pour gérer votre abonnement");
          return;
        }

        toast.promise(
          fetch("/api/create-portal-session", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userEmail,
              return_url: window.location.href,
            }),
          }).then(async (response) => {
            if (!response.ok) {
              throw new Error("Erreur lors de l'accès au portail de gestion");
            }
            const { url } = await response.json();
            setTimeout(() => {
              window.location.href = url;
            }, 1);
          }),
          {
            loading: "Redirection vers le portail de gestion...",
            success:
              "Vous allez être redirigé vers le portail de gestion Stripe",
            error:
              "Une erreur est survenue lors de l'accès au portail de gestion",
          }
        );
        return;
      }

      // Pour la souscription à un nouvel abonnement
      const authToken = localStorage.getItem("authToken");
      const stripeCustomerId =
        localStorage.getItem("stripe_customer_id") ||
        localStorage.getItem("stripeCustomerId");
      const userEmail = localStorage.getItem("userEmail");
      const username = localStorage.getItem("username");

      if (!authToken || !userEmail) {
        toast.error("Vous devez être connecté pour souscrire à un abonnement");
        return;
      }

      if (!stripeCustomerId) {
        toast.error("Impossible de récupérer votre identifiant client Stripe");
        return;
      }

      const toastId = toast.loading("Redirection vers le paiement...");
      try {
        const session = {
          stripeCustomerId,
          priceId: selectedPeriod.priceId,
          userEmail,
          username: username || userEmail, // Utiliser l'email comme fallback si le username n'est pas disponible
          duration: selectedPeriod.duration,
          totalPrice: selectedPeriod.totalPrice,
        };

        const response = await fetch("/api/create-checkout-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(session),
        });

        if (!response.ok) {
          throw new Error("Erreur lors de la création de la session");
        }

        const { url } = await response.json();
        if (url) {
          window.location.href = url;
        } else {
          throw new Error("URL de paiement non trouvée");
        }
      } catch (error) {
        console.error("Erreur:", error);
        toast.error(
          "Une erreur est survenue lors de la redirection vers le paiement"
        );
      } finally {
        toast.dismiss(toastId);
      }
    }
    // */
  };

  return (
    <div
      className={`w-full md:w-80 p-6 bg-white rounded-xl shadow-sm border transition-all duration-200 flex flex-col ${
        isPopular ? "border-vert-petant" : ""
      }`}
    >
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">{title}</h3>
          <div className="flex gap-2">
            {isPro && <Tag text="Pro" size="small" />}
          </div>
        </div>

        <div className="min-h-[120px] px-[10px] flex items-end mb-4">
          {showPeriodSelect ? (
            <div className="w-full flex justify-center">
              <BrowserTabs
                browsers={periodOptions.map((option) => ({
                  name: option.label,
                  logo: "",
                  content: (
                    <div className="pt-4">
                      <div className="flex items-end gap-1">
                        <span className="text-4xl font-bold">
                          {option.pricePerMonth}€
                        </span>
                        <span className="text-gray-500 mb-1">/mois</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        Paiement unique de {option.totalPrice}€ pour{" "}
                        {option.duration} mois
                      </div>
                    </div>
                  ),
                  tabClassname: "p-2",
                }))}
                justifyBetween={true}
                onTabChange={(index) => setSelectedPeriod(periodOptions[index])}
              />
            </div>
          ) : (
            <div className="flex flex-col justify-end mb-6 md:mb-0 md:h-[144px]">
              <div className="flex items-end gap-1">
                <span className="text-4xl font-bold">0€</span>
                <span className="text-gray-500 mb-1">/mois</span>
              </div>
              <div className="text-sm text-gray-500">Pour toujours</div>
            </div>
          )}
        </div>
      </div>

      <ul className="space-y-3 mb-6 flex-grow mt-4">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center gap-2">
            <Check className="h-5 w-5 text-vert-petant shrink-0" />
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>

      {isPro ? (
        isSelectedPeriodActive ? (
          <Button
            className="w-full opacity-75 cursor-not-allowed"
            variant="default"
            disabled
          >
            Plan actuel
          </Button>
        ) : (
          <Button
            className="w-full cursor-pointer"
            variant="default"
            onClick={handleButtonClick}
          >
            {getButtonText()}
          </Button>
        )
      ) : isPlanActive ? (
        <Button
          className="w-full opacity-75 cursor-not-allowed"
          variant="default"
          disabled
        >
          Plan actuel
        </Button>
      ) : (
        <p className="text-xs text-gray-400 text-left">
          Vous pouvez gérer votre abonnement depuis votre profil
        </p>
      )}
    </div>
  );
}

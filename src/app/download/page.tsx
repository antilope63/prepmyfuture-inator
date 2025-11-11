"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import HeroDownloadSection from "@/components/DownloadSection/HeroDownloadSection";
import DownloadTutorial from "@/components/DownloadSection/DownloadTutorial";
import InstallationTutorial from "@/components/DownloadSection/InstallationTutorial";
import ExtensionIdTutorial from "@/components/DownloadSection/ExtensionIdTutorial";
import { PaymentNotification } from "@/components/Payment/PaymentNotification";

// Composant qui utilise useSearchParams
function DownloadPageContent() {
  const searchParams = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<
    "success" | "cancel" | null
  >(null);
  const [hasPremiumSubscription, setHasPremiumSubscription] = useState(false);

  // Référence pour le défilement vers le guide d'installation
  const installationGuideRef = useRef<HTMLDivElement>(null);
  const premiumFeaturesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const status = searchParams.get("status");
    if (status === "success" || status === "cancel") {
      setPaymentStatus(status as "success" | "cancel");
    }
  }, [searchParams]);

  useEffect(() => {
    // Vérifier si nous sommes dans le contexte du client
    if (typeof window !== "undefined") {
      const abonnementData = localStorage.getItem("abonnement");
      if (abonnementData) {
        try {
          const abonnement = JSON.parse(abonnementData);
          setHasPremiumSubscription(abonnement.type_contrat !== "free");
        } catch (error) {
          console.error(
            "Erreur lors de la lecture des données d'abonnement:",
            error
          );
        }
      }
    }
  }, []);

  const handleCloseNotification = () => {
    // Supprimer le paramètre de statut de l'URL sans recharger la page
    const newUrl = window.location.pathname;
    window.history.pushState({}, "", newUrl);
    setPaymentStatus(null);
  };

  // Fonction pour défiler vers le guide d'extension ID avec une animation plus douce
  const scrollToGuide = () => {
    if (premiumFeaturesRef.current) {
      premiumFeaturesRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      // Animation personnalisée pour un défilement plus lent
      const yOffset = -0; // Ajustement pour tenir compte de la barre de navigation
      const y =
        premiumFeaturesRef.current.getBoundingClientRect().top +
        window.pageYOffset +
        yOffset;

      window.scrollTo({
        top: y,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="flex flex-col items-center justify-center bg-gray-50 w-full overflow-x-hidden px-4 sm:px-6 md:px-8">
      <HeroDownloadSection />
      <div className="mt-16 sm:mt-24 md:mt-32 w-full max-w-[900px]">
        <DownloadTutorial />
      </div>
      <div
        className="mt-8 sm:mt-12 w-full max-w-[900px]"
        ref={installationGuideRef}
      >
        <InstallationTutorial />
      </div>

      {/* Section des fonctionnalités premium */}
      <div className="w-full max-w-[900px]" ref={premiumFeaturesRef}>
        <ExtensionIdTutorial hasPremiumSubscription={hasPremiumSubscription} />
      </div>

      <PaymentNotification
        status={paymentStatus}
        onClose={handleCloseNotification}
        onScrollToGuide={scrollToGuide}
      />
    </section>
  );
}

// Composant de chargement pour le Suspense
function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-lg">Chargement...</p>
    </div>
  );
}

// Page principale qui enveloppe le contenu dans un Suspense
export default function DownloadPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DownloadPageContent />
    </Suspense>
  );
}

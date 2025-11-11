"use client";

import { HeroSection } from "@/components/Home/HeroSection";
import { CommandSection } from "@/components/Home/CommandSection";
import { CardInfoSection } from "@/components/Home/CardInfoSection";
import { TutorialSection } from "@/components/Home/TutorialSection";
import Pricing from "@/components/Home/Pricing";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PaymentNotification } from "@/components/Payment/PaymentNotification";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { LevelInfoSection } from "@/components/Home/LevelInfoSection";

function HomeContent() {
  const searchParams = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<
    "success" | "cancel" | null
  >(null);
  const router = useRouter();

  useEffect(() => {
    const status = searchParams.get("status");
    if (status === "success" || status === "cancel") {
      setPaymentStatus(status as "success" | "cancel");
    }
  }, [searchParams]);

  const handleCloseNotification = () => {
    // Supprimer le paramètre de statut de l'URL sans recharger la page
    const newUrl = window.location.pathname;
    window.history.pushState({}, "", newUrl);
    setPaymentStatus(null);
  };

  const handleDownloadClick = () => {
    router.push("/download");
  };

  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-gray-50 w-full overflow-x-hidden">
      <main className="w-full max-w-[900px] flex flex-col items-center justify-center pb-24">
        <HeroSection />
        <CommandSection />
        <CardInfoSection />
        <LevelInfoSection />
        <TutorialSection />
        <Pricing />
        <Button
          size="lg"
          className="flex items-center gap-3 h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg"
          onClick={handleDownloadClick}
        >
          <Download className="h-4 w-4 sm:h-5 sm:w-5" />
          Télécharger l&apos;extension
        </Button>
      </main>
      <PaymentNotification
        status={paymentStatus}
        onClose={handleCloseNotification}
      />
    </section>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          Chargement...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

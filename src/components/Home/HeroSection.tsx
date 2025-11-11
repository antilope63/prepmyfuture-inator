"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { ElementHighlight } from "@/components/Individuals/ElementHighlight";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function HeroSection() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    try {
      const email = localStorage.getItem("userEmail");
      setUserEmail(email);
    } catch (error) {
      console.error("Erreur d'accès au localStorage:", error);
      // Gérer l'erreur silencieusement
    }
  }, []);

  const handleDownloadClick = () => {
    router.push("/download");
  };

  return (
    <main className="relative flex flex-col items-center justify-center flex-1 px-4 sm:px-6 py-20 sm:py-40 md:py-60 h-min text-center">
      <h1 className="text-4xl mt-12 md:mt-0 sm:text-5xl md:text-6xl font-bold tracking-tight lg:text-7xl z-10 flex flex-wrap items-center justify-center">
        <ElementHighlight
          content="ProjetVoltaire"
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl inline-block md:mr-2"
          size="small"
        />
        <span className="inline-block z-10">-inator</span>
      </h1>

      <p className="mt-4 sm:mt-8 text-lg sm:text-xl leading-8 text-gray-600 max-w-3xl">
        Améliorez votre français avec une extension qui rend
        l&apos;apprentissage du français plus efficace et agréable.
      </p>

      <div className="mt-8 sm:mt-12 flex items-center gap-x-8">
        <Button
          size="lg"
          className="flex items-center gap-3 h-12 sm:h-14 px-6 sm:px-8 text-base sm:text-lg"
          onClick={handleDownloadClick}
        >
          <Download className="h-4 w-4 sm:h-5 sm:w-5" />
          Télécharger l&apos;extension
        </Button>
      </div>
    </main>
  );
}

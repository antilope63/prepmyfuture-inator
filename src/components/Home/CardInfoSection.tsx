"use client";

import { CardInfo } from "@/components/Individuals/CardInfo";
import { useEffect, useState } from "react";
import { fetchStats } from "@/functions/stat";
import { AnimatedPercentage } from "@/components/Individuals/AnimatedPercentage";

export function CardInfoSection() {
  const [stats, setStats] = useState({
    totalPhrases: 2700,
    totalUsers: 13,
    accuracy: 90,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setIsLoading(true);
        const data = await fetchStats();
        setStats(data);
      } catch (error) {
        console.error("Erreur lors du chargement des stats:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadStats();
  }, []);

  return (
    <section className="w-full max-w-[900px] px-4 mb-12 sm:mb-24">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold w-full mb-4 sm:mb-8 text-center sm:text-left">
        Mais c'est aussi ...
      </h2>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        <CardInfo
          textToHighlight={stats.totalPhrases}
          title="Base de donnée"
          text={`Une base de donnée de plus de ${stats.totalPhrases} phrases`}
          isLoading={isLoading}
        />
        <CardInfo
          textToHighlight={stats.totalUsers}
          title="Utilisateurs"
          text={`Déjà ${stats.totalUsers} utilisateurs ont installé l'extension`}
          isLoading={isLoading}
        />
        <CardInfo
          textToHighlight={<AnimatedPercentage end={90} />}
          title="Précision"
          text="L'extension a une précision de 90% sur les niveaux du module supérieur"
          isLoading={isLoading}
        />
      </section>
    </section>
  );
}

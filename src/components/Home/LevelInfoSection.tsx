"use client";

import { ImageViewer } from "@/components/Individuals/ImageViewer";

export function LevelInfoSection() {
  return (
    <section className="w-full max-w-[900px] px-4 mb-12 sm:mb-24">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold w-full text-center sm:text-left">
        L'extension fonctionne sur les modules suivant :
      </h2>
      <p className="text-base sm:text-lg mb-8">
        L'extension fonctionne sur tous les niveaux inclus dans les modules
        "Supérieur", "Orthotypographie" et "Excellence".
      </p>
      <div className="w-full">
        <ImageViewer
          src="/Level.png"
          alt="Modules supportés"
          width={900}
          height={600}
          className="w-full h-auto"
        />
      </div>
    </section>
  );
}

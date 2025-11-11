import React from "react";
import Image from "next/image";
import { ImageViewer } from "@/components/Individuals/ImageViewer";

interface LocateExtensionIdProps {
  browser?: "Chrome" | "Brave" | "Arc" | "Opera";
}

interface BrowserConfig {
  imagePath: string;
  altText: string;
  logoPath: string;
}

export function LocateExtensionId({
  browser = "Brave",
}: LocateExtensionIdProps) {
  // Définir les chemins d'images et les textes spécifiques à chaque navigateur
  const browserConfig: Record<string, BrowserConfig> = {
    Chrome: {
      imagePath: "/Browser/Tutorial/Chrome/TutorialChromeId1.png",
      altText: "Chrome Extension ID",
      logoPath: "/Browser/Chrome.png",
    },
    Brave: {
      imagePath: "/Browser/Tutorial/Brave/TutorialBraveId1.png",
      altText: "Brave Extension ID",
      logoPath: "/Browser/Brave.png",
    },
    Arc: {
      imagePath: "/Browser/Tutorial/Arc/TutorialArcId1.png",
      altText: "Arc Extension ID",
      logoPath: "/Browser/Arc.png",
    },
    Opera: {
      imagePath: "/Browser/Tutorial/Opera/TutorialOperaId1.png",
      altText: "Opera Extension ID",
      logoPath: "/Browser/Opera.png",
    },
  };

  // Utiliser la configuration du navigateur sélectionné ou celle de Brave par défaut
  const config = browserConfig[browser];

  return (
    <div className="w-full">
      <h3 className="text-xl sm:text-2xl font-bold flex flex-wrap items-center gap-2 mb-4">
        Localisez l'ID de l'extension sur{" "}
        <Image
          src={config.logoPath}
          alt={browser}
          width={22}
          height={22}
          className="inline"
        />
        {browser}
      </h3>
      <p className="mb-4 text-base sm:text-lg">
        Comme vous pouvez le voir sur la capture d'écran ci-dessous, il y a l'ID
        unique de votre extension (encadré en vert).
      </p>
      <div className="mt-4 sm:mt-6">
        <ImageViewer
          src={config.imagePath}
          alt={config.altText}
          width={1000}
          height={1000}
          className="w-full"
        />
      </div>
    </div>
  );
}

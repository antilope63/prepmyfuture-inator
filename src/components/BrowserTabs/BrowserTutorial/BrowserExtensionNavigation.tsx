import React from "react";
import Image from "next/image";
import { CopyText } from "@/components/ui/CopyText";

interface BrowserExtensionNavigationProps {
  browser?: "Chrome" | "Brave" | "Arc" | "Opera";
}

interface BrowserConfig {
  logoPath: string;
  extensionUrl: string;
  altText: string;
}

export function BrowserExtensionNavigation({
  browser = "Brave",
}: BrowserExtensionNavigationProps) {
  // Configuration spécifique à chaque navigateur
  const browserConfig: Record<string, BrowserConfig> = {
    Chrome: {
      logoPath: "/Browser/Chrome.png",
      extensionUrl: "chrome://extensions",
      altText: "Chrome",
    },
    Brave: {
      logoPath: "/Browser/Brave.png",
      extensionUrl: "brave://extensions",
      altText: "Brave",
    },
    Arc: {
      logoPath: "/Browser/Arc.png",
      extensionUrl: "arc://extensions",
      altText: "Arc",
    },
    Opera: {
      logoPath: "/Browser/Opera.png",
      extensionUrl: "opera://extensions",
      altText: "Opera",
    },
  };

  // Utiliser la configuration du navigateur sélectionné
  const config = browserConfig[browser];

  return (
    <div className="w-full">
      <h3 className="text-xl sm:text-2xl font-bold flex flex-wrap items-center gap-2 mb-4">
        Retrouver l'extension sur{" "}
        <Image
          src={config.logoPath}
          alt={config.altText}
          width={22}
          height={22}
          className="inline"
        />
        {browser}
      </h3>
      <p className="mb-4 text-base sm:text-lg">
        Ouvrez {browser} et rendez-vous sur :
      </p>
      <CopyText text={config.extensionUrl} />
    </div>
  );
}

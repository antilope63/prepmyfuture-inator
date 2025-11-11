import React from "react";
import { BrowserTabs } from "@/components/BrowserTabs/BrowserTabs";
import { BrowserInstallation } from "@/components/BrowserTabs/BrowserTutorial";

export default function InstallationTutorial() {
  return (
    <section className="py-8 sm:py-12 w-full">
      <h2 className="text-3xl md:text-4xl font-bold w-full mb-2 text-start sm:text-left">
        Comment installer l'extension ?
      </h2>
      <p className="w-full mb-4 sm:mb-8 text-base sm:text-lg text-start sm:text-left">
        Plusieurs navigateurs sont disponibles :
      </p>
      <BrowserTabs
        browsers={[
          {
            name: "Chrome",
            logo: "/Browser/Chrome.png",
            content: <BrowserInstallation browser="Chrome" />,
            width: 16,
            height: 16,
          },
          {
            name: "Brave",
            logo: "/Browser/Brave.png",
            content: <BrowserInstallation browser="Brave" />,
            width: 16,
            height: 16,
          },
          {
            name: "Arc",
            logo: "/Browser/Arc.png",
            content: <BrowserInstallation browser="Arc" />,
            width: 16,
            height: 16,
          },
          {
            name: "Opera",
            logo: "/Browser/Opera.png",
            content: <BrowserInstallation browser="Opera" />,
            width: 16,
            height: 16,
          },
          {
            name: "Safari",
            logo: "/Browser/Safari.png",
            content: <BrowserInstallation browser="Safari" />,
            width: 16,
            height: 16,
          },
        ]}
      />
    </section>
  );
}

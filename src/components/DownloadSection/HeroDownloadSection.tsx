import React from "react";
import { ElementHighlight } from "@/components/Individuals/ElementHighlight";
import { Download } from "lucide-react";

const HeroDownloadSection = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center mt-32 md:mt-24 w-full max-w-[900px] px-4 sm:px-6 md:px-8">
      <div className="space-y-4 sm:space-y-6 w-full md:w-[600px] md:pr-12 mb-8 md:mb-0">
        <h1 className="w-full tracking-tight z-10 space-y-2 flex flex-col items-center md:items-start sm:space-y-4 text-center md:text-left">
          <ElementHighlight
            content="Télechargement"
            className="font-bold text-4xl md:text-5xl lg:text-6xl inline-block mr-2"
            size="small"
          />
          <div className="flex justify-center md:justify-start">
            <span className="inline-block text-4xl md:text-5xl lg:text-6xl font-bold">
              et
            </span>
            <ElementHighlight
              content="installation"
              delay={0.4}
              className="font-bold text-4xl md:text-5xl lg:text-6xl inline-block mr-2"
              size="small"
            />
          </div>
        </h1>
        <p className="inline-block text-sm sm:text-base md:text-lg text-center md:text-justify">
          Le télechargement et l'installation de l'extension
          ProjetVoltaire-inator se font uniquement depuis le site
          projet-voltaire-inator.fr
        </p>
        <p className="inline-block text-sm sm:text-base md:text-lg text-center md:text-justify">
          Toute autre installation ne garantit pas d'avoir une version sécurisée
          et stable de l'extension.
        </p>
      </div>

      <div className="w-[100px] md:w-[300px] px-0 md:px-24 h-[100px] md:h-[300px] flex items-center justify-center">
        <Download className="h-full w-full text-vert-petant" />
      </div>
    </div>
  );
};

export default HeroDownloadSection;

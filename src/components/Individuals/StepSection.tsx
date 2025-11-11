"use client";

import { colors } from "@/lib/colors";
import React from "react";

interface StepSectionProps {
  children: React.ReactNode;
  showLastBar?: boolean;
}

export function StepSection({
  children,
  showLastBar = true,
}: StepSectionProps) {
  // Convertir children en array pour pouvoir les mapper
  const childrenArray = React.Children.toArray(children);

  return (
    <div className="flex flex-col space-y-2">
      {childrenArray.map((child, index) => (
        <div key={index} className="flex items-start relative">
          {/* Conteneur du numéro et de la barre */}
          <div className="flex flex-col items-center mr-4 md:mr-8">
            {/* Numéro de l'étape */}
            <div
              className="flex items-center justify-center w-6 md:w-8 h-6 md:h-8 rounded-full text-black font-bold text-sm md:text-xl shrink-0 z-10"
              style={{ backgroundColor: colors.vertPetant }}
            >
              {index + 1}
            </div>
            {/* Affichage conditionnel de la barre pour le dernier enfant */}
            {showLastBar || index < childrenArray.length - 1 ? (
              <div
                className="w-[2px] bg-zinc-200 absolute top-8 bottom-0 md:left-[15px] mt-2"
                style={{
                  height: "calc(100% - 3rem)",
                }}
              />
            ) : null}
          </div>

          {/* Contenu de l'étape */}
          <div className="flex-1 pb-12">{child}</div>
        </div>
      ))}
    </div>
  );
}

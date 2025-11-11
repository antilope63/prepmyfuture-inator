import React from "react";

type TagProps = {
  text?: string;
  color?: string;
  backgroundColor?: string;
  size?: "small" | "medium" | "large";
};

export default function Tag({
  text = "tag",
  color = "#000000",
  backgroundColor = "#BDED29",
  size = "medium",
}: TagProps) {
  // Définition des classes en fonction de la taille
  const sizeClasses =
    size === "small"
      ? "px-3 py-0.5 text-xs"
      : size === "large"
      ? "px-6 py-2 text-2xl"
      : "px-5 py-0.5 text-sm"; // medium par défaut

  return (
    <div
      className={`flex items-center gap-2 w-min rounded-full ${sizeClasses}`}
      style={{ backgroundColor }}
    >
      <p className="font-bold inline-block" style={{ color }}>
        {text}
      </p>
    </div>
  );
}

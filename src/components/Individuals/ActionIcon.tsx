"use client";

import { Link as LinkIcon, Pencil, Trash } from "lucide-react";
import { colors } from "@/lib/colors";
import React from "react";

interface ActionIconProps {
  type: "link" | "edit" | "delete";
  url?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export function ActionIcon({ type, url, onClick, disabled }: ActionIconProps) {
  const Icon =
    type === "link"
      ? LinkIcon
      : type === "edit"
      ? Pencil
      : type === "delete"
      ? Trash
      : null;

  const handleClick = () => {
    if (disabled) return;
    if (type === "link" && url) {
      window.open(url, "_blank");
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`cursor-pointer transition-colors duration-200 ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {Icon && (
        <Icon
          className="h-4 w-4"
          style={{ color: "rgba(156, 163, 175, 1)" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = colors.vertPetant)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "rgba(156, 163, 175, 1)")
          }
        />
      )}
    </div>
  );
}

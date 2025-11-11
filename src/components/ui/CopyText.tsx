"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface CopyTextProps {
  text: string;
  className?: string;
}

export function CopyText({ text, className }: CopyTextProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset après 2 secondes
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2 bg-zinc-100 rounded-md p-2 group relative",
        className
      )}
    >
      <code className="text-sm font-mono w-full px-4">{text}</code>
      <button
        onClick={handleCopy}
        className="p-1.5 rounded-md transition-colors hover:bg-zinc-200"
        aria-label="Copier le texte"
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4 text-zinc-500" />
        )}
      </button>
    </div>
  );
}

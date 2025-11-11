"use client";

import { ElementHighlight } from "@/components/Individuals/ElementHighlight";
import { AnimatedCounter } from "@/components/Individuals/AnimatedCounter";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface CardInfoProps {
  textToHighlight: string | number | React.ReactNode;
  title: string;
  text: string;
  duration?: number;
  isLoading?: boolean;
}

export function CardInfo({
  textToHighlight,
  title,
  text,
  duration,
  isLoading = false,
}: CardInfoProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm transition-opacity duration-200">
        <div className="flex flex-col items-start gap-3">
          <Skeleton className="h-10 w-24" />
          <div className="space-y-1.5 w-full">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex flex-col items-start gap-3">
        <ElementHighlight
          content={
            typeof textToHighlight === "number" ? (
              <AnimatedCounter
                end={textToHighlight}
                duration={duration}
                className="font-bold text-4xl inline-block text-nowrap"
              />
            ) : (
              textToHighlight
            )
          }
          className="font-bold text-4xl inline-block text-nowrap"
          size="medium"
        />
        <div className="space-y-1.5">
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="text-gray-600 text-sm">{text}</p>
        </div>
      </div>
    </div>
  );
}

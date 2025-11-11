"use client";

import { Button } from "@/components/ui/button";
import Tag from "./Tag";
import { Check } from "lucide-react";
import { PlanDefinition } from "@/lib/plans";

interface PriceCardProps {
  plan: PlanDefinition;
  currentPlanTier?: string | null;
  onSelect: (plan: PlanDefinition) => void;
  isLoading?: boolean;
}

export default function PriceCard({
  plan,
  currentPlanTier,
  onSelect,
  isLoading = false,
}: PriceCardProps) {
  const isCurrentPlan = currentPlanTier === plan.tier;

  return (
    <div
      className={`w-full md:w-80 p-6 bg-white rounded-xl border flex flex-col transition-all duration-200 ${
        plan.highlight
          ? "border-vert-petant shadow-lg shadow-vert-petant/10"
          : "border-gray-200 shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-500">
            {plan.tagline}
          </p>
          <h3 className="text-2xl font-semibold mt-1">{plan.title}</h3>
        </div>
        {plan.highlight && <Tag text={plan.highlight} size="small" />}
      </div>

      <div className="mb-6">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold">{plan.price}€</span>
          <span className="text-gray-500 text-sm">/mois</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {plan.requestQuota} requêtes/ mois incluses
        </p>
        <p className="text-sm text-gray-500 mt-2">{plan.description}</p>
      </div>

      <ul className="space-y-3 mb-6 flex-grow">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-sm">
            <Check className="h-5 w-5 text-vert-petant shrink-0" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        className="w-full"
        disabled={isCurrentPlan || isLoading}
        onClick={() => onSelect(plan)}
      >
        {isCurrentPlan
          ? "Plan actuel"
          : isLoading
          ? "Redirection..."
          : plan.ctaLabel || `Choisir ${plan.title}`}
      </Button>
    </div>
  );
}

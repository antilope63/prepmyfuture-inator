export type PlanTier = "lite" | "pro" | "ultra";

export interface PlanDefinition {
  tier: PlanTier;
  title: string;
  tagline: string;
  description: string;
  price: number;
  requestQuota: number;
  features: string[];
  stripeProductId: string;
  highlight?: string;
  ctaLabel?: string;
}

const liteProductId =
  process.env.NEXT_PUBLIC_STRIPE_PRODUCT_LITE ||
  process.env.STRIPE_PRODUCT_LITE ||
  "prod_TPCHKg0WeQn6sJ";
const proProductId =
  process.env.NEXT_PUBLIC_STRIPE_PRODUCT_PRO ||
  process.env.STRIPE_PRODUCT_PRO ||
  "prod_TPCINrbYfGAjxW";
const ultraProductId =
  process.env.NEXT_PUBLIC_STRIPE_PRODUCT_ULTRA ||
  process.env.STRIPE_PRODUCT_ULTRA ||
  "prod_TPCInlgGYkyz5M";

export const PLAN_DEFINITIONS: PlanDefinition[] = [
  {
    tier: "lite",
    title: "Lite",
    tagline: "Pour démarrer",
    description:
      "Idéal pour découvrir l'extension Prep et corriger ses fautes essentielles.",
    price: 5,
    requestQuota: 200,
    features: [
      "200 requêtes IA / mois",
      "Proxy sécurisé Prep Extension",
      "Support standard sous 72h",
    ],
    stripeProductId: liteProductId,
    ctaLabel: "Choisir Lite",
  },
  {
    tier: "pro",
    title: "Pro",
    tagline: "Usage intensif",
    description:
      "Pensé pour les utilisateurs quotidiens qui veulent un suivi prioritaire.",
    price: 8,
    requestQuota: 400,
    features: [
      "400 requêtes IA / mois",
      "Priorité sur les files d'attente",
      "Support prioritaire (<24h)",
      "Accès anticipé aux nouvelles fonctionnalités",
    ],
    stripeProductId: proProductId,
    highlight: "Populaire",
    ctaLabel: "Passer en Pro",
  },
  {
    tier: "ultra",
    title: "Ultra",
    tagline: "Équipes & power users",
    description:
      "Pour les besoins soutenus et les équipes qui veulent un support dédié.",
    price: 18,
    requestQuota: 1200,
    features: [
      "1200 requêtes IA / mois",
      "File d'exécution dédiée",
      "Support express & onboarding 1:1",
      "Licences flexibles pour votre équipe",
    ],
    stripeProductId: ultraProductId,
    ctaLabel: "Choisir Ultra",
  },
];

export const PLAN_DEFINITION_MAP: Record<PlanTier, PlanDefinition> =
  PLAN_DEFINITIONS.reduce(
    (acc, plan) => {
      acc[plan.tier] = plan;
      return acc;
    },
    {} as Record<PlanTier, PlanDefinition>
  );

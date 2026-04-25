import { BoqItem, BudgetPlan, RedesignInput } from "./types";

function defaultBudgetRange(tier: RedesignInput["budgetTier"]): string {
  if (tier === "low") return "INR 1.5L - 3.5L";
  if (tier === "high") return "INR 8L - 20L";
  return "INR 3.5L - 8L";
}

function costBand(tier: RedesignInput["budgetTier"], priority: "essential" | "optional") {
  if (tier === "low") return priority === "essential" ? "INR 10k - 35k" : "INR 5k - 15k";
  if (tier === "high")
    return priority === "essential" ? "INR 60k - 2L" : "INR 20k - 80k";
  return priority === "essential" ? "INR 25k - 80k" : "INR 10k - 35k";
}

export function buildBudgetPlan(input: RedesignInput): BudgetPlan {
  const categoryAllocations =
    input.budgetTier === "low"
      ? [
          { category: "Core furniture", percentage: 42 },
          { category: "Lighting", percentage: 12 },
          { category: "Soft furnishings", percentage: 18 },
          { category: "Paint/finishes", percentage: 16 },
          { category: "Decor", percentage: 12 },
        ]
      : input.budgetTier === "high"
        ? [
            { category: "Core furniture", percentage: 38 },
            { category: "Lighting", percentage: 16 },
            { category: "Soft furnishings", percentage: 15 },
            { category: "Paint/finishes", percentage: 13 },
            { category: "Decor", percentage: 18 },
          ]
        : [
            { category: "Core furniture", percentage: 40 },
            { category: "Lighting", percentage: 14 },
            { category: "Soft furnishings", percentage: 16 },
            { category: "Paint/finishes", percentage: 15 },
            { category: "Decor", percentage: 15 },
          ];

  const boq: BoqItem[] = [
    {
      category: "Core furniture",
      item: `${input.roomType} primary seating or anchor furniture`,
      priority: "essential",
      estimatedCostInrRange: costBand(input.budgetTier, "essential"),
      notes: "Choose scale according to room measurements and circulation.",
    },
    {
      category: "Lighting",
      item: "Ambient + task light layering",
      priority: "essential",
      estimatedCostInrRange: costBand(input.budgetTier, "essential"),
      notes: "Prefer warm LEDs to reduce heat and improve comfort.",
    },
    {
      category: "Soft furnishings",
      item: "Rugs, curtains, upholstery accents",
      priority: "optional",
      estimatedCostInrRange: costBand(input.budgetTier, "optional"),
      notes: "Use breathable fabrics for Hyderabad climate comfort.",
    },
    {
      category: "Decor",
      item: "Art, plants, accessory styling",
      priority: "optional",
      estimatedCostInrRange: costBand(input.budgetTier, "optional"),
      notes: "Phase this after essential furniture and lighting are finalized.",
    },
  ];

  return {
    budgetTier: input.budgetTier,
    totalAssumedInrRange: defaultBudgetRange(input.budgetTier),
    categoryAllocations,
    boq,
  };
}

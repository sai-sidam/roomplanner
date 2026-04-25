import { AcceptanceScore, RedesignInput } from "./types";

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function scoreVariantAcceptance(input: RedesignInput): AcceptanceScore {
  let geometryPreservation = input.strictness === "strict_staging" ? 95 : 80;
  let styleAdherence = 82;
  let budgetAlignment = 78;
  let functionalFit = 76;
  let layoutFeasibility = 72;
  const notes: string[] = [];

  if (input.refineInstruction) {
    styleAdherence += 5;
    notes.push("Refine instruction supplied; variant targets focused changes.");
  }

  if (input.clientProfile) {
    functionalFit += 10;
    notes.push("Client profile applied for personalization.");
  } else {
    notes.push("No client profile provided; personalization may be limited.");
  }

  if (input.budgetTier === "mid" || input.budgetTier === "high") {
    budgetAlignment += 6;
  } else {
    notes.push("Low budget selected; verify item choices during procurement.");
  }

  if (input.functionalGoals?.trim()) {
    functionalFit += 6;
  }

  if (input.roomMeasurements) {
    layoutFeasibility += 14;
    const area = input.roomMeasurements.lengthFt * input.roomMeasurements.widthFt;
    if (area < 120) {
      notes.push("Compact room footprint detected; furniture scale must be conservative.");
      styleAdherence -= 2;
    }
  } else {
    notes.push("No room measurements provided; layout feasibility is estimated.");
  }

  if (input.selectedLayoutId) {
    layoutFeasibility += 8;
  }

  if (input.variantCount > 3) {
    styleAdherence -= 4;
    notes.push("Higher variant count may reduce consistency across outputs.");
  }

  geometryPreservation = clamp(geometryPreservation);
  styleAdherence = clamp(styleAdherence);
  budgetAlignment = clamp(budgetAlignment);
  functionalFit = clamp(functionalFit);
  layoutFeasibility = clamp(layoutFeasibility);

  const total = Math.round(
    geometryPreservation * 0.3 +
      styleAdherence * 0.22 +
      budgetAlignment * 0.18 +
      functionalFit * 0.15 +
      layoutFeasibility * 0.15,
  );

  return {
    total,
    geometryPreservation,
    styleAdherence,
    budgetAlignment,
    functionalFit,
    layoutFeasibility,
    notes,
  };
}

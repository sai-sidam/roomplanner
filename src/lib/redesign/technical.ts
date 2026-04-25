import { RedesignInput, TechnicalPackage } from "./types";

export function buildTechnicalPackage(input: RedesignInput): TechnicalPackage {
  const lightingPlan = [
    "Use layered lighting: ambient ceiling source + task light near key activity zone + accent wall wash.",
    "Prefer warm 2700K-3000K LEDs for living comfort.",
    "Keep key fixtures aligned with circulation and seating focal points.",
  ];

  const electricalPoints = [
    "Provide dedicated points for major furniture wall (media/work/console as applicable).",
    "Add at least two convenience sockets near seating cluster.",
    "Keep one spare point for future decor/lighting upgrade.",
  ];

  const carpentryNotes = [
    "Prioritize closed storage near high-clutter zones.",
    "Respect door/window swing and ventilation while placing tall units.",
    "Use moisture-aware board/laminate selection for local climate durability.",
  ];

  if (input.clientProfile?.storagePriority === "high") {
    carpentryNotes.push("Increase hidden storage modules with easy daily access.");
  }
  if (input.clientProfile?.workFromHome) {
    electricalPoints.push("Include dedicated task lighting and charging points at work corner.");
  }

  return {
    lightingPlan,
    electricalPoints,
    carpentryNotes,
  };
}

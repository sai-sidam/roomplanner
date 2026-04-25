import { RedesignInput } from "./types";

const STRICT_STAGING_RULES = `
- Preserve the original room geometry, floor plan, and camera angle exactly.
- Keep wall, ceiling, floor, doors, windows, and structural openings unchanged.
- Do not alter room dimensions, perspective, or architectural envelope.
- Only modify furniture, decor, textiles, wall paint/finish, and lighting fixtures.
- Treat built-in elements (shelves, niches, fixed wardrobes, frames, ledges) as immutable.
- Keep window and door positions, sizes, and proportions pixel-consistent with source image.
- Do not crop, zoom, widen, rotate, or reframe the camera.
`;

const BALANCED_RULES = `
- Preserve architecture and perspective.
- You may make moderate decor and finish changes while keeping room identity intact.
`;

const CREATIVE_RULES = `
- Preserve structural architecture, but allow bold style transformations in decor and finishes.
`;

function rulesByStrictness(strictness: RedesignInput["strictness"]): string {
  switch (strictness) {
    case "balanced_redesign":
      return BALANCED_RULES;
    case "creative_makeover":
      return CREATIVE_RULES;
    default:
      return STRICT_STAGING_RULES;
  }
}

function buildClientProfileBlock(input: RedesignInput): string {
  if (!input.clientProfile) {
    return "- No explicit client profile provided.";
  }

  const profile = input.clientProfile;
  return `
- Household size: ${profile.householdSize ?? "unknown"}
- Children: ${profile.children ? "yes" : "no/unknown"}
- Pets: ${profile.pets ? "yes" : "no/unknown"}
- Seniors: ${profile.seniors ? "yes" : "no/unknown"}
- Work from home: ${profile.workFromHome ? "yes" : "no/unknown"}
- Hosting frequency: ${profile.hostingFrequency ?? "unknown"}
- Storage priority: ${profile.storagePriority ?? "unknown"}
- Maintenance tolerance: ${profile.maintenanceTolerance ?? "unknown"}
- Preferred styles: ${profile.preferredStyles?.join(", ") || "none specified"}
- Avoid styles: ${profile.avoidStyles?.join(", ") || "none specified"}
- Notes: ${profile.notes?.trim() || "none"}
`.trim();
}

export function buildVariantPrompt(input: RedesignInput, variantSeed: number): string {
  const layoutText = input.layoutDirection?.trim()
    ? `- Layout direction: ${input.layoutDirection}`
    : "- Layout direction: derive from best-practice circulation and focal planning.";

  const selectedLayoutText = input.selectedLayoutId?.trim()
    ? `- Selected layout option id: ${input.selectedLayoutId}`
    : "- Selected layout option id: auto";

  const catalogContext =
    input.catalogDocs && input.catalogDocs.length
      ? `\nRetrieved catalog context:\n${input.catalogDocs
          .map((doc) => `- ${doc.title}: ${doc.content.slice(0, 220)}`)
          .join("\n")}`
      : "";

  return `
You are an expert interior designer and virtual staging artist.
Task: redesign this ${input.roomType} in ${input.style} style for a home in Hyderabad, India.

Hard constraints:
${rulesByStrictness(input.strictness)}

Immutable architecture lock (must pass all):
- Window placement must remain exactly unchanged.
- Shelf placement and size must remain exactly unchanged.
- Room envelope (walls, floor boundaries, ceiling height impression) must remain unchanged.
- Camera viewpoint and perspective must remain unchanged.
- If an element cannot be edited without changing architecture, leave it unchanged.

Knowledge packs to apply:
1) Hyderabad climate-aware: prefer heat-resilient, breathable fabrics, low-heat lighting, and cooling palette strategy.
2) India budget-aware (${input.budgetTier}): prioritize practical and locally feasible furniture/decor choices.
3) Strict geometry QA: final output must look like the same room photograph with upgraded interiors.

Design preferences:
- Color palette: ${input.colorPalette}
- Functional goals: ${input.functionalGoals?.trim() || "family comfort and practical use"}
- Must keep: ${input.mustKeep?.trim() || "retain structure and fixed architecture"}
- Must remove: ${input.mustRemove?.trim() || "none"}
- Additional constraints: ${input.hardConstraints?.trim() || "none"}
${layoutText}
${selectedLayoutText}

Client profile:
${buildClientProfileBlock(input)}

Variant guidance:
- Produce variant ${variantSeed} of ${input.variantCount} with distinct decor composition.
- Ensure photorealistic furniture scale and realistic lighting.
- No text overlays, no watermark, no collage.
- The final output must look like the same photo with staged furniture/decor only.
${input.refineInstruction ? `- Refine instruction (high priority): ${input.refineInstruction}` : ""}
${catalogContext}
`;
}

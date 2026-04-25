import { runRedesignPipeline } from "../lib/redesign/pipeline";
import fs from "node:fs/promises";

function parseArgs(argv: string[]): Record<string, string> {
  const parsed: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) {
      parsed[key] = "true";
      continue;
    }
    parsed[key] = value;
    i++;
  }
  return parsed;
}

function printUsage() {
  // Keeping usage explicit makes command-based execution predictable.
  console.log(`
Usage:
  npm run redesign -- --image "<path>" --roomType "<type>" --style "<style>" [options]

Required:
  --image         Path to room image (jpg/png/webp)
  --roomType      Room type (e.g., "living room")
  --style         Design style (e.g., "modern japandi")

Optional:
  --budget        low | mid | high (default: mid)
  --palette       Color palette text
  --mustKeep      Items to retain
  --mustRemove    Items to remove
  --goals         Functional goals
  --constraints   Hard constraints
  --profile       Path to client profile JSON
  --measurements  Path to room measurements JSON
  --catalog       Path to catalog docs JSON (optional local RAG)
  --project       Project name for multi-room style bible
  --layout        Preferred layout direction text
  --layoutId      Selected layout option id
  --refine        Delta instruction (e.g., "change sofa only")
  --strictness    strict_staging | balanced_redesign | creative_makeover
  --variants      Number of variants (1-6, default: 3)
  --outDir        Custom output directory (default: ./runs)
`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.image || !args.roomType || !args.style) {
    printUsage();
    process.exit(1);
  }

  let clientProfile: unknown;
  if (args.profile) {
    const profileRaw = await fs.readFile(args.profile, "utf8");
    clientProfile = JSON.parse(profileRaw);
  }

  let roomMeasurements: unknown;
  if (args.measurements) {
    const raw = await fs.readFile(args.measurements, "utf8");
    roomMeasurements = JSON.parse(raw);
  }

  let catalogDocs: unknown;
  if (args.catalog) {
    const raw = await fs.readFile(args.catalog, "utf8");
    catalogDocs = JSON.parse(raw);
  }

  const rawInput = {
    roomImagePath: args.image,
    roomType: args.roomType,
    style: args.style,
    budgetTier: args.budget ?? "mid",
    colorPalette: args.palette ?? "warm neutrals",
    mustKeep: args.mustKeep,
    mustRemove: args.mustRemove,
    functionalGoals: args.goals,
    hardConstraints: args.constraints,
    clientProfile,
    roomMeasurements,
    projectName: args.project,
    layoutDirection: args.layout,
    selectedLayoutId: args.layoutId,
    catalogDocs,
    refineInstruction: args.refine,
    strictness: args.strictness ?? "strict_staging",
    variantCount: args.variants ? Number(args.variants) : 3,
  };

  const result = await runRedesignPipeline({
    rawInput,
    outputDir: args.outDir,
  });

  console.log(`Run complete: ${result.runId}`);
  console.log(`Output directory: ${result.runDir}`);
  console.log(`Report: ${result.reportPath}`);
  console.log(`Layout options: ${result.layoutPath}`);
  console.log(`BOQ: ${result.boqPath}`);
  console.log(`Technical package: ${result.technicalPath}`);
  for (const variant of result.variants) {
    console.log(
      `Variant ${variant.variantIndex}: ${variant.outputPath} (score ${variant.acceptance.total})`,
    );
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Redesign failed: ${message}`);
  process.exit(1);
});

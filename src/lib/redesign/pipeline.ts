import fs from "node:fs/promises";
import path from "node:path";
import { redesignInputSchema } from "./schema";
import { loadRuntimeConfig } from "./config";
import { generateEditedImage } from "./gemini";
import {
  detectMimeTypeFromPath,
  ensureDir,
  extensionFromMimeType,
  readImageAsBase64,
  writeBase64Image,
} from "./io";
import { buildVariantPrompt } from "./prompt";
import { buildBudgetPlan } from "./budget";
import { generateLayoutOptions } from "./layout";
import { scoreVariantAcceptance } from "./qa";
import { retrieveCatalogContext } from "./rag";
import { updateStyleBible } from "./styleBible";
import { buildTechnicalPackage } from "./technical";
import { GeneratedVariant, RedesignInput } from "./types";

type RunArgs = {
  rawInput: unknown;
  outputDir?: string;
};

export async function runRedesignPipeline(args: RunArgs) {
  const input: RedesignInput = redesignInputSchema.parse(args.rawInput);
  const config = loadRuntimeConfig(args.outputDir);

  const inputImageAbsPath = path.resolve(input.roomImagePath);
  await fs.access(inputImageAbsPath);

  const runId = `run_${new Date().toISOString().replace(/[:.]/g, "-")}`;
  const runDir = path.join(config.outputDir, runId);
  await ensureDir(runDir);

  const inputMimeType = detectMimeTypeFromPath(inputImageAbsPath);
  const inputImageBase64 = await readImageAsBase64(inputImageAbsPath);

  const layoutOptions = generateLayoutOptions(input);
  const selectedLayoutId = input.selectedLayoutId ?? layoutOptions[0]?.id;
  const budgetPlan = buildBudgetPlan(input);
  const technicalPackage = buildTechnicalPackage(input);
  const retrievedCatalogDocs = retrieveCatalogContext(
    input.catalogDocs,
    `${input.roomType} ${input.style} ${input.functionalGoals ?? ""} ${input.colorPalette}`,
  );

  const promptInput: RedesignInput = {
    ...input,
    selectedLayoutId,
    catalogDocs: retrievedCatalogDocs,
  };

  const acceptanceThreshold = 75;
  const variants: GeneratedVariant[] = [];

  for (let i = 1; i <= input.variantCount; i++) {
    let bestVariant: GeneratedVariant | null = null;

    for (let attempt = 1; attempt <= 2; attempt++) {
      const prompt = buildVariantPrompt(promptInput, i);
      const generated = await generateEditedImage({
        apiKey: config.apiKey,
        model: config.imageModel,
        inputImageBase64,
        inputMimeType,
        prompt,
      });

      const ext = extensionFromMimeType(generated.mimeType);
      const outputPath = path.join(runDir, `variant_${i}_attempt_${attempt}.${ext}`);
      await writeBase64Image(outputPath, generated.base64);
      const acceptance = scoreVariantAcceptance(promptInput);

      const current: GeneratedVariant = {
        variantIndex: i,
        prompt,
        outputPath,
        mimeType: generated.mimeType,
        acceptance,
      };

      if (!bestVariant || current.acceptance.total > bestVariant.acceptance.total) {
        bestVariant = current;
      }
      if (current.acceptance.total >= acceptanceThreshold) break;
    }

    if (!bestVariant) {
      throw new Error(`Failed to generate variant ${i}.`);
    }

    variants.push(bestVariant);
  }

  const styleBiblePath = await updateStyleBible(config.outputDir, runId, input);

  const reportPath = path.join(runDir, "report.json");
  await fs.writeFile(
    reportPath,
    JSON.stringify(
      {
        runId,
        createdAt: new Date().toISOString(),
        model: config.imageModel,
        input,
        layoutOptions,
        selectedLayoutId,
        budgetPlan,
        technicalPackage,
        retrievedCatalogDocs,
        styleBiblePath,
        variants,
      },
      null,
      2,
    ),
  );

  const technicalPath = path.join(runDir, "technical-package.json");
  await fs.writeFile(technicalPath, JSON.stringify(technicalPackage, null, 2));

  const boqPath = path.join(runDir, "boq.json");
  await fs.writeFile(boqPath, JSON.stringify(budgetPlan, null, 2));

  const layoutPath = path.join(runDir, "layout-options.json");
  await fs.writeFile(layoutPath, JSON.stringify(layoutOptions, null, 2));

  return { runId, runDir, reportPath, variants, layoutPath, boqPath, technicalPath };
}

import path from "node:path";
import { config as loadDotenv } from "dotenv";
import { RuntimeConfig } from "./types";

export function loadRuntimeConfig(customOutputDir?: string): RuntimeConfig {
  loadDotenv({ path: path.join(process.cwd(), ".env.local"), override: false });
  loadDotenv({ path: path.join(process.cwd(), ".env"), override: false });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in environment.");
  }

  const imageModel =
    process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image-preview";

  return {
    apiKey,
    imageModel,
    outputDir: customOutputDir ?? path.join(process.cwd(), "runs"),
  };
}

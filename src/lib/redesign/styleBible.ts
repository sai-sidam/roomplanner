import fs from "node:fs/promises";
import path from "node:path";
import { RedesignInput } from "./types";
import { ensureDir } from "./io";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function updateStyleBible(
  outputDir: string,
  runId: string,
  input: RedesignInput,
) {
  if (!input.projectName?.trim()) return null;

  const styleBiblesDir = path.join(outputDir, "style-bibles");
  await ensureDir(styleBiblesDir);

  const key = slugify(input.projectName);
  const targetPath = path.join(styleBiblesDir, `${key}.json`);

  let existing: {
    projectName: string;
    preferredStyles: string[];
    palettes: string[];
    rooms: Array<{ roomType: string; runId: string; style: string }>;
  } = {
    projectName: input.projectName,
    preferredStyles: [],
    palettes: [],
    rooms: [],
  };

  try {
    const oldRaw = await fs.readFile(targetPath, "utf8");
    existing = JSON.parse(oldRaw) as typeof existing;
  } catch {
    // First run for this project.
  }

  const styles = new Set(existing.preferredStyles);
  styles.add(input.style);
  const palettes = new Set(existing.palettes);
  palettes.add(input.colorPalette);

  existing.preferredStyles = Array.from(styles);
  existing.palettes = Array.from(palettes);
  existing.rooms.push({
    roomType: input.roomType,
    runId,
    style: input.style,
  });

  await fs.writeFile(targetPath, JSON.stringify(existing, null, 2));
  return targetPath;
}

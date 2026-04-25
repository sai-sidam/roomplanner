import fs from "node:fs/promises";
import path from "node:path";

export async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

export function detectMimeTypeFromPath(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  return "image/png";
}

export function extensionFromMimeType(mimeType: string): string {
  if (mimeType.includes("jpeg")) return "jpg";
  if (mimeType.includes("webp")) return "webp";
  return "png";
}

export async function readImageAsBase64(filePath: string): Promise<string> {
  const bytes = await fs.readFile(filePath);
  return bytes.toString("base64");
}

export async function writeBase64Image(
  outPath: string,
  base64Data: string,
): Promise<void> {
  await fs.writeFile(outPath, Buffer.from(base64Data, "base64"));
}

import { GoogleGenAI, Modality } from "@google/genai";

type GenerateImageArgs = {
  apiKey: string;
  model: string;
  inputImageBase64: string;
  inputMimeType: string;
  prompt: string;
};

export type GeneratedImage = {
  base64: string;
  mimeType: string;
};

export async function generateEditedImage(
  args: GenerateImageArgs,
): Promise<GeneratedImage> {
  const ai = new GoogleGenAI({ apiKey: args.apiKey });

  const response = await ai.models.generateContent({
    model: args.model,
    contents: [
      { text: args.prompt },
      {
        inlineData: {
          data: args.inputImageBase64,
          mimeType: args.inputMimeType,
        },
      },
    ],
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const candidate of response.candidates ?? []) {
    for (const part of candidate.content?.parts ?? []) {
      if (part.inlineData?.data) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType ?? "image/png",
        };
      }
    }
  }

  throw new Error("Gemini returned no image data.");
}

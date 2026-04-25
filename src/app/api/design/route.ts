import { NextResponse } from "next/server";

type DesignRequest = {
  roomType: string;
  designStyle: string;
  houseGoal: string;
  colorPalette: string;
  budget: string;
  constraints?: string;
};

const MODEL_NAME = "gemini-2.5-flash";
const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

function buildPrompt(input: DesignRequest): string {
  return `
You are an expert interior designer helping a homeowner design their newly bought house.
Provide practical, realistic suggestions that can be implemented.

Inputs:
- Room type: ${input.roomType}
- Style preference: ${input.designStyle}
- Goal: ${input.houseGoal}
- Preferred color palette: ${input.colorPalette}
- Budget level: ${input.budget}
- Constraints: ${input.constraints?.trim() || "None"}

Output format:
1) Concept (2-3 sentences)
2) Furniture layout plan (bullet points)
3) Materials and finishes (bullet points)
4) Lighting plan (bullet points)
5) Decor and styling details (bullet points)
6) Shopping priorities for budget optimization (numbered list)
7) One-week implementation checklist (day-by-day bullets)
`;
}

function parseGeminiText(responseJson: unknown): string {
  const data = responseJson as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  return (
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? ""
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing GEMINI_API_KEY. Set it in your .env.local file and restart the dev server.",
      },
      { status: 500 },
    );
  }

  let body: DesignRequest;
  try {
    body = (await request.json()) as DesignRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.roomType || !body.designStyle || !body.houseGoal) {
    return NextResponse.json(
      {
        error:
          "Please provide roomType, designStyle, and houseGoal to generate a design.",
      },
      { status: 400 },
    );
  }

  const prompt = buildPrompt(body);

  const geminiResponse = await fetch(
    `${GEMINI_API_BASE}/${MODEL_NAME}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      }),
    },
  );

  if (!geminiResponse.ok) {
    const errorText = await geminiResponse.text();
    return NextResponse.json(
      {
        error: "Gemini request failed.",
        details: errorText,
      },
      { status: 502 },
    );
  }

  const data = (await geminiResponse.json()) as unknown;
  const designPlan = parseGeminiText(data);

  if (!designPlan) {
    return NextResponse.json(
      {
        error: "No design content returned by Gemini.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ designPlan });
}

import { GoogleGenAI } from "@google/genai";

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "GEMINI_API_KEY environment variable is not configured on Netlify.",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { userInput, systemPrompt } = body;

    if (!userInput || !systemPrompt) {
      return new Response(
        JSON.stringify({ error: "Missing userInput or systemPrompt" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build-netlify" } },
    });

    const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-flash-latest"];
    let rawText = "";

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: userInput,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.6,
          },
        });
        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (e) {
        continue;
      }
    }

    const cleanResult = (rawText || "").replace(/\*{3,}/g, "").replace(/\*\*/g, "").trim();

    return new Response(JSON.stringify({ result: cleanResult }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || "피드백 생성 실패" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

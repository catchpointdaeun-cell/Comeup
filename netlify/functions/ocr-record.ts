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
    const { imageBase64, mimeType, targetName, targetType } = body;

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "이미지 데이터가 누락되었습니다." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, "");
    const cleanMime = mimeType || "image/jpeg";

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build-netlify" } },
    });

    const systemPrompt = `
당신은 대한민국 고등학교 학교생활기록부(NEIS 학생부) 전문 문서 인식 및 텍스트 구조화 AI 전문가입니다.
사용자가 촬영하거나 캡처하여 업로드한 학교생활기록부 인쇄본/화면 사진에서 한국어 본문 텍스트를 고정밀도로 추출(OCR)하십시오.

[필수 추출 및 정제 원칙]:
1. [정확한 한글 인식 및 오탈자/줄바꿈 보정]:
   - 표, 서식, 줄바꿈으로 인해 단어가 비정상적으로 끊어진 경우 자연스러운 문장으로 이어 붙이십시오.
   - 불필요한 서식 테두리, 학생 개인정보 등은 제외하고 실제 기록된 본문 내용만 추출하십시오.
2. [지정된 대상 맞춤 추출]:
   - 사용자가 특정 과목('${targetName || '지정 항목'}')의 세특이나 특정 활동란을 요청한 경우, 해당 항목 서술 문단만 정확히 발췌하여 반환하십시오.

반드시 유효한 JSON 형식으로만 응답하십시오:
{
  "extractedText": "해당 칸에 들어갈 추출된 본문 텍스트 전문",
  "detectedTitle": "사진에서 감지된 항목명",
  "confidence": "high",
  "sections": [],
  "note": "추출 완료"
}
`;

    const promptText = `첨부된 생기부 사진에서 '${targetName || '생기부 본문'}'에 해당하는 서술 텍스트를 고정밀 인식하여 추출해 주세요.`;

    const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-flash-latest"];
    let rawText = "";

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: cleanBase64,
              },
            },
            { text: promptText },
          ],
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.1,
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

    let parsed: any = null;
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {}
    }

    if (!parsed || !parsed.extractedText) {
      const fallbackText = rawText
        .replace(/^```json/i, "")
        .replace(/^```/i, "")
        .replace(/```$/, "")
        .trim();
      parsed = {
        extractedText: fallbackText,
        detectedTitle: targetName || "생기부 추출 내용",
        confidence: "medium",
      };
    }

    return new Response(JSON.stringify({ result: parsed }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || "OCR 분석 실패" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

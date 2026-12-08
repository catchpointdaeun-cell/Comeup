// Unified AI Service for OCR, Feedback, and Proofreading
// Supports Express backend, Netlify Functions, and client-side fallback with VITE_GEMINI_API_KEY
import { sanitizeTextForAI } from '../utils/privacySanitizer';

export interface OCROutputSection {
  name: string;
  type: 'subject' | 'fixed';
  content: string;
}

export interface OCRAnalysisResult {
  extractedText: string;
  detectedTitle?: string;
  confidence?: 'high' | 'medium' | 'low';
  sections?: OCROutputSection[];
  note?: string;
}

export interface LengthAnalysis {
  isOverLimit: boolean;
  originalLength: number;
  correctedLength?: number;
  limit: number;
  message?: string;
}

export interface ProofreadResponse {
  correctedText: string;
  lengthAnalysis?: LengthAnalysis;
  violationsFound?: Array<{
    type: string;
    original: string;
    replaced: string;
    reason: string;
  }>;
  neisViolations?: Array<{
    category: string;
    foundText: string;
    reason: string;
    suggestion: string;
  }>;
  spellingCorrections?: Array<{
    original: string;
    corrected: string;
    reason: string;
  }>;
  summaryComment: string;
}

// Key resolution: LocalStorage custom override > VITE_GEMINI_API_KEY > GEMINI_API_KEY
export const STORAGE_KEY_CUSTOM_GEMINI = 'catchpoint_custom_gemini_key';

export function getEffectiveGeminiApiKey(): string {
  if (typeof window !== 'undefined') {
    const customKey = localStorage.getItem(STORAGE_KEY_CUSTOM_GEMINI)?.trim();
    if (customKey) return customKey;
  }

  const viteKey = ((import.meta as any).env?.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  if (viteKey) return viteKey;

  const nodeKey = ((import.meta as any).env?.GEMINI_API_KEY as string | undefined)?.trim();
  if (nodeKey) return nodeKey;

  return '';
}

export function setCustomGeminiApiKey(key: string): void {
  if (typeof window !== 'undefined') {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY_CUSTOM_GEMINI, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEY_CUSTOM_GEMINI);
    }
  }
}

// Live diagnostics function to test any API key directly
export async function testGeminiApiKey(
  apiKeyToTest?: string
): Promise<{ success: boolean; message: string; modelName?: string; rawError?: string }> {
  const key = apiKeyToTest?.trim() || getEffectiveGeminiApiKey();

  // 1. First test via backend API (Express / Cloud Run container)
  try {
    const res = await fetch('/api/gemini/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { 'x-gemini-key': key } : {}),
      },
      body: JSON.stringify({ customApiKey: key || undefined }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        return {
          success: true,
          message: key
            ? '입력하신 Gemini API 키가 정상 작동합니다! (AI 연결 성공)'
            : '서버 환경에 등록된 Gemini API 키가 정상 작동합니다! (AI 연결 성공)',
          modelName: 'gemini-3.8-flash',
        };
      }
    }
  } catch {
    // Backend endpoint not reachable (e.g. Netlify client-side only), continue to direct REST
  }

  if (!key) {
    return {
      success: false,
      message: 'API 키가 입력되지 않았거나 서버 환경 변수가 없습니다. Google AI Studio에서 발급받은 키를 입력해 주세요.',
    };
  }

  // 2. Direct REST Fallback testing
  const models = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];
  let lastErrorDetail = '';

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const payload = {
        contents: [
          {
            parts: [{ text: 'Hello, respond with OK.' }],
          },
        ],
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        return {
          success: true,
          message: `API 키가 정상 작동합니다! (${model} 모델 연결 성공)`,
          modelName: model,
        };
      }

      const errJson = await res.json().catch(() => null);
      const errMsg = errJson?.error?.message || `HTTP ${res.status}`;
      const errStatus = errJson?.error?.status || '';
      lastErrorDetail = `${errMsg} (${errStatus})`;

      if (res.status === 400 || errMsg.includes('API_KEY_INVALID') || errMsg.includes('API key not valid')) {
        return {
          success: false,
          message: '유효하지 않은 API 키입니다. Google AI Studio에서 키를 다시 복사하여 정확히 입력했는지 확인해 주세요.',
          rawError: lastErrorDetail,
        };
      }

      if (res.status === 403 || errMsg.includes('PERMISSION_DENIED')) {
        return {
          success: false,
          message: 'API 접근 권한이 거부되었습니다. (학교/기관 구글 계정일 경우 Google Cloud 정책 제한이 있을 수 있으니 개인 Gmail 계정으로 키를 생성해 보세요.)',
          rawError: lastErrorDetail,
        };
      }

      if (res.status === 429 || errMsg.includes('RESOURCE_EXHAUSTED')) {
        return {
          success: false,
          message: '호출 사용량 한도(Quota)가 일시적으로 초과되었습니다. 잠시 후 다시 시도해 주세요.',
          rawError: lastErrorDetail,
        };
      }
    } catch (err: any) {
      lastErrorDetail = err?.message || '네트워크 연결 오류';
    }
  }

  return {
    success: false,
    message: `Gemini API 연결 실패: ${lastErrorDetail}`,
    rawError: lastErrorDetail,
  };
}

// Client-side direct Gemini REST call helper
async function callGeminiDirectRest(
  contents: any[],
  systemInstruction: string,
  temperature: number = 0.3
): Promise<string> {
  const apiKey = getEffectiveGeminiApiKey();

  if (!apiKey) {
    throw new Error(
      'Gemini API 키가 등록되지 않았습니다. 우측 상단 [설정(⚙️)] > [Gemini AI API 키 설정]에서 키를 입력하시거나 Netlify 환경 변수를 등록해 주세요.'
    );
  }

  const models = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const payload: any = {
        contents,
        generationConfig: {
          temperature,
        },
      };

      if (systemInstruction) {
        payload.systemInstruction = {
          parts: [{ text: systemInstruction }],
        };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        const errMsg = errJson?.error?.message || `HTTP ${res.status}`;
        throw new Error(`Gemini API [${model}]: ${errMsg}`);
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return text;
      }
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      console.warn(`[Direct Gemini Client] Model ${model} fallback:`, errMsg.slice(0, 150));
      if (errMsg.includes('503') || errMsg.includes('high demand') || errMsg.includes('429')) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
      continue;
    }
  }

  throw lastError || new Error('Gemini API 응답을 받아오지 못했습니다.');
}

// 1. OCR Record Analysis
export async function analyzeRecordImageWithAI(
  imageBase64: string,
  mimeType: string,
  targetName: string,
  targetType: string
): Promise<OCRAnalysisResult> {
  // Clean base64 prefix
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, '');
  const cleanMime = mimeType || 'image/jpeg';
  const customKey = getEffectiveGeminiApiKey();

  // 1. Try Backend / Netlify Serverless API endpoint
  try {
    const response = await fetch('/api/gemini/ocr-record', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customKey ? { 'x-gemini-key': customKey } : {}),
      },
      body: JSON.stringify({
        imageBase64: cleanBase64,
        mimeType: cleanMime,
        targetName,
        targetType,
        customApiKey: customKey || undefined,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data.result) {
        return data.result;
      }
    } else {
      const errData = await response.json().catch(() => null);
      console.warn('Backend endpoint /api/gemini/ocr-record returned non-ok, falling back to direct client API:', errData?.error || response.status);
    }
  } catch (err: any) {
    console.warn('Backend OCR call failed, falling back to direct client API:', err?.message || err);
  }

  // 2. Direct Client-side Gemini API Fallback
  const isTargetComprehensive = targetName && (
    targetName.includes('행동특성') ||
    targetName.includes('종합의견') ||
    targetName.includes('행특')
  );

  const systemPrompt = `
당신은 대한민국 고등학교 학교생활기록부(NEIS 학생부) 전문 문서 인식 및 텍스트 구조화 AI 전문가입니다.
사용자가 촬영하거나 캡처하여 업로드한 학교생활기록부 인쇄본/화면 사진에서 한국어 본문 텍스트를 고정밀도로 추출(OCR)하십시오.

[핵심 규칙 - 행동특성 및 종합의견 (행특/종합의견) 최우선 정밀 식별]:
- 사진에 '8. 행동특성 및 종합의견', '행동특성 및 종합의견', '행동특성 종합의견', '행특', '종합의견', '담임의견', '행동발달' 등의 표제어가 있거나, 담임교사가 학생의 1년간 학교생활, 인성, 관계성, 학업태도, 리더십, 기본생활습관 등을 종합 평가 서술한 문단인 경우:
  1) 절대로 일반 교과목(세특)으로 분류하거나 교과목 리스트에 추가하려 하지 마십시오.
  2) 반드시 type: "fixed", name: "행동특성 및 종합의견"으로 식별하십시오.
  3) detectedTitle은 반드시 "행동특성 및 종합의견"으로 지정하십시오.
  4) 표 머리글(예: '8. 행동특성 및 종합의견', '학년', '1', '2', '3', '담임', '직인', 쪽번호 등)은 모두 제외하고, 오직 학생의 행동특성을 서술한 본문 내용(~함, ~를 보임, ~가 돋보임 등)만 깔끔하게 extractedText에 담으십시오.

[필수 추출 및 정제 원칙]:
1. [정확한 한글 인식 및 문맥 기반 맞춤법·오탈자 자동 보정]:
   - 표, 서식, 줄바꿈으로 인해 단어나 조사가 비정상적으로 끊어진 경우 자연스러운 문장으로 결합하십시오.
   - 사진 폰트 번짐이나 인쇄 뭉개짐으로 인한 오인식(예: 'ㄹ'과 'ㅁ', 'ㅐ'와 'ㅔ', 받침 누락 등)을 한국어 문맥(Context)에 맞추어 표준어 맞춤법에 맞게 자연스럽게 보정하여 추출하십시오.
   - 워터마크, 페이지 번호, 서식 테두리, 학생 개인정보(주민번호, 학번 등 표 헤더) 등 불필요한 메타 정보는 제외하고, 실제 기록된 본문 내용(활동 내역, 교과 세특, 종합의견 서술문)만 추출하십시오.
2. [창체 및 교과목 세특 정밀 분류]:
   - 창의적 체험활동(자율활동, 동아리활동, 진로활동, 봉사활동) 및 행동특성 및 종합의견은 type: "fixed"로 분류하십시오.
   - 국어, 수학, 영어, 한국사, 과학, 사회 등 일반 교과목 세특은 type: "subject"로 분류하십시오.
3. [지정된 대상 맞춤 추출]:
   - 사용자가 특정 칸(예: '${targetName || '지정 항목'}')을 요청한 경우, 사진 내에서 해당 항목에 해당하는 서술 문단을 최우선으로 발췌하여 'extractedText'에 반환하십시오.
   - 사진 내에 행동특성 및 종합의견이 포함되어 있다면 반드시 sections 배열에도 type: "fixed", name: "행동특성 및 종합의견"으로 온전히 포함시키십시오.
4. [격식 있는 완성 문장 유지]:
   - 세특 및 행동특성 고유의 문장 끝맺음(~함, ~를 보임, ~를 탐구함 등)을 온전히 보존하십시오.

반드시 유효한 JSON 형식으로만 응답하십시오:
{
  "extractedText": "해당 칸에 들어갈 추출된 본문 텍스트 전문 (메타헤더 제외)",
  "detectedTitle": "사진에서 감지된 대표 항목명 (예: 행동특성 및 종합의견, 국어 등)",
  "confidence": "high",
  "sections": [
    {
      "name": "항목명 (예: 행동특성 및 종합의견, 수학, 자율활동 등)",
      "type": "fixed" | "subject",
      "content": "해당 항목의 본문 텍스트"
    }
  ],
  "note": "추출 완료"
}
`;

  const promptText = `
[요청 정보]:
- 대상 칸: ${targetName ? `${targetName} (${targetType || '항목'})` : '생기부 자동 인식'}
- 작업: 첨부된 생기부 사진에서 ${isTargetComprehensive ? "'행동특성 및 종합의견' 서술문" : targetName ? `'${targetName}' 영역의 서술 내용` : '생기부 텍스트'}을 정확히 인식하여 추출해 주세요.
${isTargetComprehensive ? "★ 주의: 사진 내 표 헤더('8. 행동특성 및 종합의견', '학년' 등)를 제거하고 학생에 대해 서술된 종합의견 본문 텍스트 전체를 빠짐없이 추출하여 extractedText에 담아주세요." : ""}
`;

  const contents = [
    {
      parts: [
        {
          inlineData: {
            mimeType: cleanMime,
            data: cleanBase64,
          },
        },
        { text: promptText },
      ],
    },
  ];

  const rawText = await callGeminiDirectRest(contents, systemPrompt, 0.1);
  let parsed: any = null;
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      // json parse fallback
    }
  }

  if (parsed) {
    if (!parsed.extractedText && parsed.note) {
      parsed.extractedText = parsed.note;
    }
    return parsed;
  }

  const cleanFallback = rawText
    .replace(/^```json/i, '')
    .replace(/^```/i, '')
    .replace(/```$/, '')
    .trim();

  return {
    extractedText: cleanFallback,
    detectedTitle: targetName || '생기부 추출 내용',
    confidence: 'medium',
  };
}

// 2. AI Feedback
export async function getAIFeedback(userInput: string, systemPrompt: string): Promise<string> {
  // Enforce security: Sanitize user PII so AI only processes educational context
  const secureInput = sanitizeTextForAI(userInput);
  const customKey = getEffectiveGeminiApiKey();

  // 1. Try Backend / Netlify endpoint
  try {
    const response = await fetch('/api/gemini/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customKey ? { 'x-gemini-key': customKey } : {}),
      },
      body: JSON.stringify({ userInput: secureInput, systemPrompt, customApiKey: customKey || undefined }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data.result) {
        return (data.result as string).replace(/\*{3,}/g, '').replace(/\*\*/g, '').trim();
      }
    } else {
      const errData = await response.json().catch(() => null);
      console.warn('Backend feedback returned error, falling back to direct client API:', errData?.error || response.status);
    }
  } catch (err: any) {
    console.warn('Backend feedback fetch failed, falling back to direct client API:', err?.message || err);
  }

  // 2. Direct Fallback
  const contents = [
    {
      parts: [{ text: secureInput }],
    },
  ];

  const rawText = await callGeminiDirectRest(contents, systemPrompt, 0.6);
  return rawText.replace(/\*{3,}/g, '').replace(/\*\*/g, '').trim();
}

// 3. AI Proofreading & Spellchecking
export async function getAIProofread(checkText: string, systemPrompt: string): Promise<ProofreadResponse> {
  // Enforce security: Sanitize user PII so AI only processes educational sentence text
  const secureText = sanitizeTextForAI(checkText);
  const customKey = getEffectiveGeminiApiKey();

  // 1. Try Backend / Netlify endpoint
  try {
    const response = await fetch('/api/gemini/spellcheck', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customKey ? { 'x-gemini-key': customKey } : {}),
      },
      body: JSON.stringify({ userInput: secureText, systemPrompt, customApiKey: customKey || undefined }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      const rawResult = data.result || '';
      let parsed: ProofreadResponse | null = null;
      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          // json parse fallback
        }
      }
      if (parsed && parsed.correctedText) {
        return parsed;
      }
    } else {
      const errData = await response.json().catch(() => null);
      console.warn('Backend spellcheck returned error, falling back to direct client API:', errData?.error || response.status);
    }
  } catch (err: any) {
    console.warn('Backend spellcheck fetch failed, falling back to direct client API:', err?.message || err);
  }

  // 2. Direct Fallback
  const contents = [
    {
      parts: [{ text: secureText }],
    },
  ];

  const rawText = await callGeminiDirectRest(contents, systemPrompt, 0.2);
  let parsed: ProofreadResponse | null = null;
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      // json parse fallback
    }
  }

  if (parsed && parsed.correctedText) {
    return parsed;
  }

  const cleanFallback = rawText
    .replace(/^```json/i, '')
    .replace(/^```/i, '')
    .replace(/```$/, '')
    .trim();

  return {
    correctedText: cleanFallback || checkText,
    neisViolations: [],
    spellingCorrections: [],
    summaryComment: 'AI 맞춤법 및 문장 교정이 완료되었습니다.',
  };
}

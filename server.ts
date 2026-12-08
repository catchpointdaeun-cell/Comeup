import express from "express";
import http from "http";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const app = express();
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

const PORT = 3000;

// Security sanitizer to prevent user personal identifying information (PII) from being leaked to AI
const sanitizeTextForAI = (rawText: string): string => {
  if (!rawText || typeof rawText !== "string") return "";
  let sanitized = rawText;
  // 1. Resident registration number
  sanitized = sanitized.replace(/\b\d{6}\s*[-–—]\s*[1-4]\d{6}\b/g, "[개인정보보호:생년월일/식별번호 마스킹]");
  sanitized = sanitized.replace(/\b\d{6}\s*[-–—]\s*[1-4]\*{6}\b/g, "[개인정보보호:생년월일/식별번호 마스킹]");
  // 2. Phone numbers
  sanitized = sanitized.replace(/\b01[016789]\s*[-–—.]?\s*\d{3,4}\s*[-–—.]?\s*\d{4}\b/g, "[전화번호 마스킹]");
  // 3. Email addresses
  sanitized = sanitized.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[이메일 마스킹]");
  // 4. Student IDs & exact class numbers
  sanitized = sanitized.replace(/학번\s*[:：]\s*\d{4,5}/g, "학번: [마스킹]");
  sanitized = sanitized.replace(/\b\d\s*학년\s*\d{1,2}\s*반\s*\d{1,2}\s*번/g, "[학적정보 마스킹]");
  return sanitized;
};

// Gemini Client initialization
const getGeminiClient = (customApiKey?: string) => {
  const apiKey = (customApiKey || "").trim() || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ACTIVE_GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-3.8-flash",
];

// In-memory / persistent data store for rooms, chats, and member grades
interface Room {
  id: string;
  category: string;
  name: string;
  password: string;
  creatorId: string;
  creatorName: string;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  createdAt: string;
}

interface MemberGrade {
  userId: string;
  customId: string;
  avatarUrl?: string;
  shareGrades: boolean;
  joinedRoomId: string;
  gpa1?: number | null;
  gpa2?: number | null;
  gpa3?: number | null;
  gpa1_5?: number | null;
  gpa2_5?: number | null;
  gpa3_5?: number | null;
  lastUpdated: string;
}

const roomsStore = new Map<string, Room>();
const chatsStore = new Map<string, ChatMessage[]>();
const memberGradesStore = new Map<string, MemberGrade>();

// Seed default room for demo
const defaultRoomId = "room_demo_1";
roomsStore.set(defaultRoomId, {
  id: defaultRoomId,
  category: "용남고등학교",
  name: "2026학년도 수시 파이널 스터디",
  password: "123",
  creatorId: "demo_admin",
  creatorName: "용남고 최고관리자",
  createdAt: new Date().toISOString(),
});
chatsStore.set(defaultRoomId, [
  {
    id: "msg_1",
    roomId: defaultRoomId,
    senderId: "demo_admin",
    senderName: "용남고 최고관리자",
    text: "환영합니다! 그룹원간 내신 GPA 공유 및 생기부 관련 질문을 남겨주세요.",
    createdAt: new Date().toISOString(),
  },
]);

// Helper function for resilient Gemini generation with model fallbacks
const generateWithFallback = async (
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string,
  temperature = 0.5,
  models = ACTIVE_GEMINI_MODELS
): Promise<string> => {
  let lastError: any = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature,
        },
      });
      const text = response.text;
      if (text) {
        return text;
      }
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      console.warn(`[Gemini API] Model ${model} fallback triggered:`, errMsg.slice(0, 150));
      // If temporary high demand spike (503) or rate limit (429), wait briefly before falling back
      if (err?.status === 503 || errMsg.includes('503') || errMsg.includes('high demand') || err?.status === 429) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
      continue;
    }
  }

  throw lastError || new Error("Gemini AI 서비스를 일시적으로 이용할 수 없습니다.");
};

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Gemini status & diagnostic endpoints
app.get("/api/gemini/status", (_req, res) => {
  const hasServerKey = Boolean(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY);
  res.json({
    hasServerKey,
    activeModels: ACTIVE_GEMINI_MODELS,
  });
});

app.post("/api/gemini/test", async (req, res) => {
  try {
    const customKey = (req.headers["x-gemini-key"] as string) || req.body?.customApiKey;
    const ai = getGeminiClient(customKey);
    const text = await generateWithFallback(
      ai,
      "Hello! Respond with: OK",
      "You are a test assistant.",
      0.1,
      ACTIVE_GEMINI_MODELS
    );
    res.json({
      success: true,
      message: `Gemini API가 성공적으로 응답했습니다. (${text.trim().slice(0, 30)})`,
      models: ACTIVE_GEMINI_MODELS,
    });
  } catch (err: any) {
    const errMsg = err?.message || String(err);
    res.status(500).json({
      success: false,
      error: errMsg,
    });
  }
});

// Helper function for multimodal Gemini generation (OCR / Image Understanding)
const generateMultimodalWithFallback = async (
  ai: GoogleGenAI,
  imagePart: { inlineData: { mimeType: string; data: string } },
  promptText: string,
  systemInstruction: string,
  temperature = 0.1,
  models = ACTIVE_GEMINI_MODELS
): Promise<string> => {
  let lastError: any = null;

  for (const model of models) {
    try {
      const config: any = {
        systemInstruction,
        temperature,
        responseMimeType: "application/json",
      };

      // Disable reasoning delay for high-speed OCR text extraction
      if (model.includes("gemini-3")) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
      }

      const response = await ai.models.generateContent({
        model,
        contents: [
          imagePart,
          { text: promptText },
        ],
        config,
      });
      const text = response.text;
      if (text) {
        return text;
      }
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      console.warn(`[Gemini OCR API] Model ${model} fallback triggered:`, errMsg.slice(0, 150));
      // If temporary high demand spike (503) or rate limit (429), wait briefly before falling back
      if (err?.status === 503 || errMsg.includes('503') || errMsg.includes('high demand') || err?.status === 429) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      continue;
    }
  }

  throw lastError || new Error("Gemini AI 생기부 이미지 인식 서비스를 일시적으로 이용할 수 없습니다.");
};

// Gemini AI OCR & Student Record Image Recognition Endpoint
app.post("/api/gemini/ocr-record", async (req, res) => {
  try {
    const { imageBase64, mimeType, targetName, targetType, customApiKey } = req.body;
    const headerKey = req.headers["x-gemini-key"] as string | undefined;
    const effectiveCustomKey = headerKey || customApiKey;

    if (!imageBase64) {
      return res.status(400).json({ error: "이미지 데이터(Base64)가 누락되었습니다." });
    }

    // Clean base64 data URL prefix if present
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, "");
    const cleanMimeType = mimeType || "image/jpeg";

    const ai = getGeminiClient(effectiveCustomKey);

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
  "confidence": "high" | "medium" | "low",
  "sections": [
    {
      "name": "항목명 (예: 행동특성 및 종합의견, 수학, 자율활동 등)",
      "type": "fixed" | "subject",
      "content": "해당 항목의 본문 텍스트"
    }
  ],
  "note": "추출 관련 참고사항(1문장)"
}
`;

    const promptText = `
[요청 정보]:
- 대상 칸: ${targetName ? `${targetName} (${targetType || '항목'})` : '생기부 자동 인식'}
- 작업: 첨부된 생기부 사진에서 ${isTargetComprehensive ? "'행동특성 및 종합의견' 서술문" : targetName ? `'${targetName}' 영역의 서술 내용` : '생기부 텍스트'}을 정확히 인식하여 추출해 주세요.
${isTargetComprehensive ? "★ 주의: 사진 내 표 헤더('8. 행동특성 및 종합의견', '학년' 등)를 제거하고 학생에 대해 서술된 종합의견 본문 텍스트 전체를 빠짐없이 추출하여 extractedText에 담아주세요." : ""}
`;

    const imagePart = {
      inlineData: {
        mimeType: cleanMimeType,
        data: cleanBase64,
      },
    };

    const rawResponse = await generateMultimodalWithFallback(
      ai,
      imagePart,
      promptText,
      systemPrompt,
      0.1
    );

    let parsed: any = null;
    const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        // fallback
      }
    }

    if (!parsed) {
      const fallbackText = rawResponse
        .replace(/^```json/i, "")
        .replace(/^```/i, "")
        .replace(/```$/, "")
        .trim();
      parsed = {
        extractedText: fallbackText,
        detectedTitle: targetName || "생기부 추출 내용",
        confidence: "medium",
      };
    } else if (!parsed.extractedText && parsed.note) {
      parsed.extractedText = parsed.note;
    }

    res.json({ result: parsed });
  } catch (error: any) {
    console.error("Error calling Gemini OCR API:", error);
    res.status(500).json({ error: error?.message || "생기부 이미지 텍스트 인식 중 오류가 발생했습니다." });
  }
});

// Gemini AI Feedback Endpoint
app.post("/api/gemini/feedback", async (req, res) => {
  try {
    const { userInput, systemPrompt, customApiKey } = req.body;
    const headerKey = req.headers["x-gemini-key"] as string | undefined;
    const effectiveCustomKey = headerKey || customApiKey;

    if (!userInput || !systemPrompt) {
      return res.status(400).json({ error: "Missing userInput or systemPrompt" });
    }

    // Security sanitization: strip any sensitive personal identifying numbers/info
    const safeInput = sanitizeTextForAI(userInput);

    const ai = getGeminiClient(effectiveCustomKey);
    const resultText = await generateWithFallback(
      ai,
      safeInput,
      systemPrompt,
      0.6
    );
    res.json({ result: resultText });
  } catch (error: any) {
    console.error("Error calling Gemini API for feedback:", error);
    res.status(500).json({ error: error?.message || "Gemini API Call Failed" });
  }
});

// Gemini AI Spell check & NEIS Style Endpoint
app.post("/api/gemini/spellcheck", async (req, res) => {
  try {
    const { userInput, systemPrompt, customApiKey } = req.body;
    const headerKey = req.headers["x-gemini-key"] as string | undefined;
    const effectiveCustomKey = headerKey || customApiKey;

    if (!userInput || !systemPrompt) {
      return res.status(400).json({ error: "Missing userInput or systemPrompt" });
    }

    // Security sanitization: strip any sensitive personal identifying numbers/info
    const safeInput = sanitizeTextForAI(userInput);

    const ai = getGeminiClient(effectiveCustomKey);
    const resultText = await generateWithFallback(
      ai,
      safeInput,
      systemPrompt,
      0.2
    );
    res.json({ result: resultText });
  } catch (error: any) {
    console.error("Error calling Gemini API for spellcheck:", error);
    res.status(500).json({ error: error?.message || "Gemini API Call Failed" });
  }
});

// Room Endpoints
app.get("/api/rooms", (req, res) => {
  const query = ((req.query.q as string) || (req.query.category as string) || "").trim().toLowerCase();
  const roomsList = Array.from(roomsStore.values())
    .filter((room) => {
      if (!query) return true;
      const catMatch = (room.category || "").toLowerCase().includes(query);
      const nameMatch = (room.name || "").toLowerCase().includes(query);
      const creatorMatch = (room.creatorName || "").toLowerCase().includes(query);
      return catMatch || nameMatch || creatorMatch;
    })
    .map((room) => ({
      id: room.id,
      category: room.category,
      name: room.name,
      creatorId: room.creatorId,
      creatorName: room.creatorName,
      createdAt: room.createdAt,
      hasPassword: Boolean(room.password),
    }));
  res.json({ rooms: roomsList });
});

app.post("/api/rooms", (req, res) => {
  const { category, name, password, creatorId, creatorName } = req.body;
  if (!category || !name || !password) {
    return res.status(400).json({ error: "필수 정보가 누락되었습니다." });
  }

  const id = `room_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const newRoom: Room = {
    id,
    category,
    name,
    password,
    creatorId: creatorId || "anonymous",
    creatorName: creatorName || "익명학생",
    createdAt: new Date().toISOString(),
  };

  roomsStore.set(id, newRoom);
  chatsStore.set(id, []);
  res.json({ room: newRoom });
});

app.post("/api/rooms/:id/join", (req, res) => {
  const roomId = req.params.id;
  const { password } = req.body;
  const room = roomsStore.get(roomId);

  if (!room) {
    return res.status(404).json({ error: "존재하지 않는 그룹방입니다." });
  }

  if (room.password !== password) {
    return res.status(401).json({ error: "비밀번호가 일치하지 않습니다." });
  }

  res.json({ success: true, room });
});

app.delete("/api/rooms/:id", (req, res) => {
  const roomId = req.params.id;
  roomsStore.delete(roomId);
  chatsStore.delete(roomId);
  res.json({ success: true });
});

// Chat Endpoints
app.get("/api/rooms/:id/chats", (req, res) => {
  const roomId = req.params.id;
  const msgs = chatsStore.get(roomId) || [];
  res.json({ messages: msgs });
});

app.post("/api/rooms/:id/chats", (req, res) => {
  const roomId = req.params.id;
  const { senderId, senderName, senderAvatar, text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "메시지 내용이 필요합니다." });
  }

  const chatMsgs = chatsStore.get(roomId) || [];
  const newMsg: ChatMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    roomId,
    senderId: senderId || "anonymous",
    senderName: senderName || "익명학생",
    senderAvatar: senderAvatar || "",
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };

  chatMsgs.push(newMsg);
  chatsStore.set(roomId, chatMsgs);
  res.json({ message: newMsg });
});

// Member Grade Sharing Endpoints
app.get("/api/members/grades", (_req, res) => {
  const list = Array.from(memberGradesStore.values()).filter((item) => item.shareGrades);
  res.json({ members: list });
});

app.post("/api/members/grades", (req, res) => {
  const gradeData: MemberGrade = req.body;
  if (!gradeData.userId) {
    return res.status(400).json({ error: "userId required" });
  }
  memberGradesStore.set(gradeData.userId, {
    ...gradeData,
    lastUpdated: new Date().toISOString(),
  });
  res.json({ success: true });
});

// Vite / Static server setup
async function startServer() {
  const httpServer = http.createServer(app);
  const isHmrDisabled = process.env.DISABLE_HMR === "true";

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: "spa",
    });

    if (isHmrDisabled) {
      app.get("/@vite/client", async (_req, res, next) => {
        try {
          const result = await vite.transformRequest("/@vite/client");
          if (!result) return next();
          const patched = result.code.replace(
            /\btransport\.connect\(createHMRHandler\(/g,
            "(() => {})(createHMRHandler("
          );
          res.setHeader("Content-Type", "application/javascript");
          res.send(patched);
        } catch {
          next();
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

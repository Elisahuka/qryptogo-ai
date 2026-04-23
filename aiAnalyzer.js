import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "./config.js";

function extractJsonObject(text) {
  if (!text) return "{}";
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

  const fenced = trimmed.match(/```json\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) return fenced[1].trim();

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1);

  return "{}";
}

function normalizeAnalysisShape(parsed) {
  return {
    daily_summary: parsed?.daily_summary || "No summary generated.",
    important_updates: {
      compliance_and_regulations:
        parsed?.important_updates?.compliance_and_regulations || [],
      crypto_market_growth: parsed?.important_updates?.crypto_market_growth || [],
      user_adoption_trends: parsed?.important_updates?.user_adoption_trends || []
    },
    qryptogo_actionable_insights: {
      business_impact:
        parsed?.qryptogo_actionable_insights?.business_impact || [],
      pitch_deck_updates:
        parsed?.qryptogo_actionable_insights?.pitch_deck_updates || [],
      recommended_actions_next_7_days:
        parsed?.qryptogo_actionable_insights?.recommended_actions_next_7_days || []
    }
  };
}

function buildPrompt(newsPayload) {
  const compactSources = newsPayload.successful.map((src, index) => ({
    id: index + 1,
    url: src.url,
    title: src.title,
    snippet: src.snippet
  }));

  return `
You are an analyst for QryptoGo, a startup in crypto/fintech.

Analyze the following latest news snippets and return STRICT JSON with this schema:
{
  "daily_summary": "string",
  "important_updates": {
    "compliance_and_regulations": ["string"],
    "crypto_market_growth": ["string"],
    "user_adoption_trends": ["string"]
  },
  "qryptogo_actionable_insights": {
    "business_impact": ["string"],
    "pitch_deck_updates": ["string"],
    "recommended_actions_next_7_days": ["string"]
  }
}

Rules:
- Focus strongly on Indonesia context (OJK, Bank Indonesia, local market and adoption).
- Keep bullets concise and practical.
- If a category has no strong signal, return an empty array.
- Return ONLY valid JSON.

News payload:
${JSON.stringify(compactSources, null, 2)}
`.trim();
}

export async function analyzeNewsWithAI(newsPayload) {
  const disableGemini = (process.env.DISABLE_GEMINI || "").toLowerCase() === "true";
  if (disableGemini) {
    return {
      mode: "fallback",
      daily_summary:
        "Gemini is disabled by DISABLE_GEMINI=true, so this run used fallback mode only.",
      important_updates: {
        compliance_and_regulations: [],
        crypto_market_growth: [],
        user_adoption_trends: []
      },
      qryptogo_actionable_insights: {
        business_impact: ["AI summarization is intentionally disabled for this run."],
        pitch_deck_updates: [
          "Use manual notes for updates while running in fallback-only mode."
        ],
        recommended_actions_next_7_days: [
          "Set DISABLE_GEMINI=false and configure GEMINI_API_KEY to re-enable AI summaries."
        ]
      }
    };
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return {
      mode: "fallback",
      daily_summary:
        "GEMINI_API_KEY is missing. AI analysis was skipped. Add it to .env to enable full summaries and insights.",
      important_updates: {
        compliance_and_regulations: [],
        crypto_market_growth: [],
        user_adoption_trends: []
      },
      qryptogo_actionable_insights: {
        business_impact: [
          "Set GEMINI_API_KEY in .env before daily run to generate strategic insights."
        ],
        pitch_deck_updates: [
          "Add a placeholder slide: 'AI-generated market and regulation updates'."
        ],
        recommended_actions_next_7_days: [
          "Configure API key and re-run `npm run daily:update`."
        ]
      }
    };
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: config.model,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json"
    },
    systemInstruction:
      "You are a precise fintech strategy analyst. Return strict JSON only."
  });

  try {
    const result = await model.generateContent(buildPrompt(newsPayload));
    const raw = result.response?.text() || "{}";
    const jsonText = extractJsonObject(raw);
    const parsed = JSON.parse(jsonText);

    return {
      mode: "ai",
      ...normalizeAnalysisShape(parsed)
    };
  } catch (error) {
    const reason = error?.message || "Unknown Gemini error";
    console.error(`[QryptoGo][Gemini] Analysis request failed: ${reason}`);
    if (error?.status) {
      console.error(`[QryptoGo][Gemini] HTTP status: ${error.status}`);
    }
    if (error?.errorDetails) {
      console.error(
        `[QryptoGo][Gemini] Details: ${JSON.stringify(error.errorDetails)}`
      );
    }
    return {
      mode: "fallback",
      daily_summary:
        "Gemini request failed, so this run used fallback mode. News was fetched successfully but AI summarization is unavailable right now.",
      important_updates: {
        compliance_and_regulations: [],
        crypto_market_growth: [],
        user_adoption_trends: []
      },
      qryptogo_actionable_insights: {
        business_impact: [
          "Gemini API is currently unavailable due to quota/rate-limit constraints."
        ],
        pitch_deck_updates: [
          "Temporarily use manual update notes until Gemini quota is available."
        ],
        recommended_actions_next_7_days: [
          "Check Gemini quota and model access in Google AI Studio project settings.",
          "Retry later or switch to a project/key with active free-tier quota."
        ]
      },
      fallback_reason: reason
    };
  }
}

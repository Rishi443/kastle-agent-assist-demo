import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

// Demo scoring: enhanced heuristics with varied results
function sentiment(text: string): { score: number; label: "Negative"|"Neutral"|"Positive" } {
  const positiveWords = ["great","thanks","thank you","happy","helpful","awesome","good","glad","excellent","wonderful","perfect","amazing","satisfied","pleased"];
  const negativeWords = ["angry","upset","terrible","bad","frustrated","complaint","issue","problem","disappointed","confused","concerned","worried","difficult"];
  const neutralWords = ["okay","fine","understand","see","got it","alright"];
  
  const tl = text.toLowerCase();
  let score = 0;
  
  // Enhanced scoring with more nuance
  positiveWords.forEach(w => { if (tl.includes(w)) score += 0.3; });
  negativeWords.forEach(w => { if (tl.includes(w)) score -= 0.4; });
  neutralWords.forEach(w => { if (tl.includes(w)) score += 0.1; });
  
  // Add context-based scoring
  if (tl.includes("autopay") || tl.includes("set up")) score += 0.2;
  if (tl.includes("payment") && tl.includes("help")) score += 0.2;
  if (tl.includes("verify") && tl.includes("loan")) score += 0.1;
  
  // Add some randomness for demo variety
  const randomVariation = (Math.random() - 0.5) * 0.3;
  score += randomVariation;
  
  score = Math.max(-1, Math.min(1, score));
  const label = score > 0.2 ? "Positive" : score < -0.2 ? "Negative" : "Neutral";
  return { score, label };
}

function compliance(text: string): { score: number; tips: string[] } {
  const tips: string[] = [];
  let score = 100;
  if (!/verify|verification|authenticate|identity/i.test(text)) {
    score -= 20; tips.push("Add explicit identity verification.");
  }
  if (!/consent|disclosure|record/i.test(text)) {
    score -= 10; tips.push("State recording/consent disclosure.");
  }
  if (!/next steps|email|confirmation|autopay|payment/i.test(text)) {
    score -= 10; tips.push("Clarify next steps and send confirmation.");
  }
  score = Math.max(0, score);
  return { score, tips };
}

export async function POST(req: NextRequest) {
  const { text } = await req.json();
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  // Try LLM classification first
  try {
    if (process.env.OPENAI_API_KEY) {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const prompt = `You are a QA assistant for mortgage servicing calls.
Classify OVERALL CUSTOMER SENTIMENT as one of: Negative, Neutral, Positive.
Provide a COMPLIANCE score 0-100 where 100 means fully compliant.
List up to 3 short coaching tips if score < 100.
Return strict JSON with keys: sentimentLabel, sentimentScore (-1..1), complianceScore (0..100), tips (string[]).`;
      type ChatPayload = {
        model: string;
        temperature: number;
        messages: Array<{ role: "system" | "user"; content: string }>;
        response_format: { type: "json_object" };
      };
      const payload: ChatPayload = {
        model: process.env.SCORE_MODEL || "gpt-4o-mini",
        temperature: 0,
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: text.slice(-6000) },
        ],
        response_format: { type: "json_object" },
      };
      const r = await openai.chat.completions.create(payload);
      const data = JSON.parse(r.choices[0].message.content || "{}");
      return NextResponse.json({
        sentimentScore: Number(data.sentimentScore),
        sentimentLabel: String(data.sentimentLabel || "Neutral"),
        complianceScore: Number(data.complianceScore),
        coachingTips: Array.isArray(data.tips) ? data.tips : [],
      });
    }
    if (process.env.ANTHROPIC_API_KEY) {
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      const msg = await anthropic.messages.create({
        model: process.env.SCORE_MODEL || "claude-3-5-sonnet-latest",
        max_tokens: 300,
        temperature: 0,
        system: "Return strict JSON only.",
        messages: [{ role: "user", content: `TEXT:\n${text}\n\nReturn JSON with sentimentLabel, sentimentScore (-1..1), complianceScore (0..100), tips (string[])` }],
      });
      const content = msg.content[0]?.type === "text" ? msg.content[0].text : "{}";
      const data = JSON.parse(content);
      return NextResponse.json({
        sentimentScore: Number(data.sentimentScore),
        sentimentLabel: String(data.sentimentLabel || "Neutral"),
        complianceScore: Number(data.complianceScore),
        coachingTips: Array.isArray(data.tips) ? data.tips : [],
      });
    }
  } catch {}

  // Fallback heuristics
  const s = sentiment(text);
  const c = compliance(text);
  return NextResponse.json({ sentimentScore: s.score, sentimentLabel: s.label, complianceScore: c.score, coachingTips: c.tips });
}



import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }) : null;

const systemPrompt = `You are a concise call summarizer for mortgage servicing.
Summarize the interaction in 3-5 bullet points and a 1-sentence outcome.
Include: verification, reason for call, actions taken, next steps, and disclaimers if any.`;

export async function POST(req: NextRequest) {
  const { text } = await req.json();
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // Prefer real LLM if keys are present; else fallback template
  try {
    if (openai) {
      const res = await openai.chat.completions.create({
        model: process.env.SUMMARY_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text.slice(-4000) },
        ],
        temperature: 0.3,
        max_tokens: 350,
      });
      const content = res.choices[0]?.message?.content || "";
      return NextResponse.json({ summary: content });
    }
    if (anthropic) {
      const res = await anthropic.messages.create({
        model: process.env.SUMMARY_MODEL || "claude-3-5-sonnet-latest",
        max_tokens: 350,
        temperature: 0.3,
        system: systemPrompt,
        messages: [{ role: "user", content: text.slice(-4000) }],
      });
      const content = res.content[0]?.type === "text" ? res.content[0].text : "";
      return NextResponse.json({ summary: content });
    }
  } catch {
    // fallthrough to template
  }

  // Template fallback
  const lines = text.split("\n").filter(Boolean).slice(-6);
  const bullets = lines.map(l => `- ${l.replace(/^Agent:|^Customer:/, "").trim()}`);
  const template = `${bullets.join("\n")}\n\nOutcome: Customer question addressed; follow-up email sent if applicable.`;
  return NextResponse.json({ summary: template });
}



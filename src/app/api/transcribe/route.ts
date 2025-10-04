import { NextResponse } from "next/server";
import { createClient } from "@deepgram/sdk";
import OpenAI from "openai";

const dg = process.env.DEEPGRAM_API_KEY ? createClient(process.env.DEEPGRAM_API_KEY) : null;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export const runtime = "nodejs";

export async function POST(req: Request) {
  const form = await req.formData();
  const provider = String(form.get("provider") || "simulated");
  const file = form.get("audio");
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "no audio" }, { status: 400 });
  }
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  try {
    if (provider === "deepgram") {
      if (!dg) return NextResponse.json({ error: "Deepgram not configured" }, { status: 400 });
      const res = await dg.listen.prerecorded.transcribeFile(buffer, {
        model: process.env.DEEPGRAM_MODEL || "nova-2",
        smart_format: true,
        language: "en",
      });
      const text = res?.result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";
      return NextResponse.json({ text });
    }
    if (provider === "openai-whisper") {
      if (!openai) return NextResponse.json({ error: "OpenAI not configured" }, { status: 400 });
      const fileForApi = new File([buffer], "chunk.webm", { type: (file as Blob).type || "audio/webm" });
      const tr = await openai.audio.transcriptions.create({ file: fileForApi as File, model: process.env.WHISPER_MODEL || "whisper-1" });
      return NextResponse.json({ text: tr.text || "" });
    }
    return NextResponse.json({ text: "" });
  } catch {
    return NextResponse.json({ error: "transcription failed" }, { status: 500 });
  }
}



import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // For demo, we accept payload and no-op. A real impl would write to DB.
  await req.text();
  return NextResponse.json({ ok: true });
}



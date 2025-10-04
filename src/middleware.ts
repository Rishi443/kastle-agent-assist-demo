import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const enabled = process.env.BASIC_AUTH_PASSWORD;
  if (!enabled) return NextResponse.next();
  const auth = req.headers.get("authorization");
  if (!auth || !auth.startsWith("Basic ")) {
    return new NextResponse("Unauthorized", { status: 401, headers: { "WWW-Authenticate": "Basic realm=demo" } });
  }
  const [, b64] = auth.split(" ");
  const [user, pass] = Buffer.from(b64, "base64").toString().split(":");
  if (pass !== process.env.BASIC_AUTH_PASSWORD) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/agent-assist/:path*", "/api/:path*"],
};



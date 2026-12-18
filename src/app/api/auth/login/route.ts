import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPinTimingSafe
} from "@/lib/auth";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/security";

const loginSchema = z
  .object({
    pin: z.string().min(4).max(32)
  })
  .strict();

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid PIN format" }, { status: 400 });
  }

  if (!verifyPinTimingSafe(parsed.data.pin)) {
    return NextResponse.json({ error: "Invalid Executive PIN" }, { status: 401 });
  }

  const token = createSessionToken("admin");
  const res = NextResponse.json({ authenticated: true, role: "admin" });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8
  });
  return res;
}

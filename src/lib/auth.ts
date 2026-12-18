import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "gp_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24) {
    return process.env.SESSION_SECRET;
  }
  // Safe deterministic local-dev fallback (production MUST set SESSION_SECRET in .env.local)
  return "dev-only-griha-pravesh-ephemeral-signing-key-2026";
}

export function getAdminPin(): string {
  return process.env.ADMIN_ACCESS_PIN || "GP2026";
}

export function verifyPinTimingSafe(candidate: string): boolean {
  const expected = getAdminPin();
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) {
    // Constant-time dummy comparison to avoid leaking length via timing
    crypto.timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(role: "admin"): string {
  const payload = JSON.stringify({
    role,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString("hex")
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { valid: boolean; role?: string } {
  if (!token || !token.includes(".")) return { valid: false };
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return { valid: false };

  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return { valid: false };
    }
    return { valid: true, role: parsed.role };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token).valid;
}

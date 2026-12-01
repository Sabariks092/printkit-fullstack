import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "printkit_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "printkit-dev-fallback-session-secret-change-in-production"
  );
}

export function getAdminCredentials() {
  const password = process.env.ADMIN_PASSWORD?.trim() || "admin123";
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() || "";
  const isWeakSecret =
    !secret ||
    secret === "replace_with_a_long_random_secret_string_at_least_32_chars" ||
    secret.length < 16;

  return {
    username: process.env.ADMIN_USERNAME?.trim() || "admin",
    password,
    isUsingDefaultCredentials:
      !process.env.ADMIN_PASSWORD ||
      password === "change_this_strong_password" ||
      password === "admin123" ||
      isWeakSecret,
  };
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(username: string): string {
  const payload = {
    sub: username,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null
): { username: string; exp: number } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  const expectedSig = signPayload(payloadB64);

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { sub?: string; exp?: number };

    if (!parsed.sub || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }

    return { username: parsed.sub, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const creds = getAdminCredentials();
  const userMatch =
    username.trim().toLowerCase() === creds.username.toLowerCase();
  const passA = Buffer.from(password);
  const passB = Buffer.from(creds.password);
  if (passA.length !== passB.length) return false;
  return userMatch && crypto.timingSafeEqual(passA, passB);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<
  { session: { username: string; exp: number }; errorResponse: null } | { session: null; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please sign in to the admin panel." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

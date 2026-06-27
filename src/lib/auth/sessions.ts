// lib/auth/session.ts
import { redis } from "@/lib/db/redisConfig";
import { generateSessionId } from "@/lib/auth/token";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// ── Constants ─────────────────────────────────────────────────────────────────

export const SESSION_COOKIE     = "session";
const SESSION_TTL_SEC           = 30 * 24 * 60 * 60;  // 30 days
const SESSION_REFRESH_THRESHOLD = 15 * 24 * 60 * 60;  // refresh if < 15 days remain

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SessionData {
  userId:    string;
  email:     string;
  role:      string;
  createdAt: string;
  expiresAt: string;
}

export interface Session extends SessionData {
  id: string;
}

// ── Create ────────────────────────────────────────────────────────────────────

export async function createSession(
  userId: string,
  email: string,
  role: string
): Promise<string> {
  const sessionId = generateSessionId();
  const now       = new Date();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SEC * 1000);

  const data: SessionData = {
    userId,
    email,
    role,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  // Atomic: SET + EXPIRE in one pipeline
  const pipeline = redis.pipeline();
  pipeline.set(`session:${sessionId}`, JSON.stringify(data), "EX", SESSION_TTL_SEC);
  pipeline.sadd(`user_sessions:${userId}`, sessionId);
  pipeline.expire(`user_sessions:${userId}`, SESSION_TTL_SEC);
  await pipeline.exec();

  return sessionId;
}

// ── Validate (with sliding TTL) ───────────────────────────────────────────────

export async function validateSession(
  sessionId: string
): Promise<Session | null> {
  if (!sessionId) return null;

  const raw = await redis.get(`session:${sessionId}`);
  if (!raw) return null;

  let data: SessionData;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }

  const expiresAt = new Date(data.expiresAt);

  // Belt & suspenders: should already be gone via Redis TTL
  if (expiresAt < new Date()) {
    await redis.del(`session:${sessionId}`);
    return null;
  }

  // Copenhagen Book sliding window: push back TTL if within last 15 days
  const secondsRemaining = (expiresAt.getTime() - Date.now()) / 1000;
  if (secondsRemaining < SESSION_REFRESH_THRESHOLD) {
    const newExpiresAt = new Date(Date.now() + SESSION_TTL_SEC * 1000);
    data.expiresAt = newExpiresAt.toISOString();

    const pipeline = redis.pipeline();
    pipeline.set(`session:${sessionId}`, JSON.stringify(data), "EX", SESSION_TTL_SEC);
    pipeline.expire(`user_sessions:${data.userId}`, SESSION_TTL_SEC);
    await pipeline.exec();
  }

  return { ...data, id: sessionId };
}

// ── Invalidate One ────────────────────────────────────────────────────────────

export async function invalidateSession(sessionId: string): Promise<void> {
  const raw = await redis.get(`session:${sessionId}`);
  const pipeline = redis.pipeline();
  if (raw) {
    const data = JSON.parse(raw) as SessionData;
    pipeline.srem(`user_sessions:${data.userId}`, sessionId);
  }
  pipeline.del(`session:${sessionId}`);
  await pipeline.exec();
}

// ── Invalidate ALL Sessions for a User ────────────────────────────────────────
// Call on: password change, password reset, email verified, role change

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  const sessionIds = await redis.smembers(`user_sessions:${userId}`);
  if (sessionIds.length > 0) {
    const pipeline = redis.pipeline();
    sessionIds.forEach((id) => pipeline.del(`session:${id}`));
    pipeline.del(`user_sessions:${userId}`);
    await pipeline.exec();
  }
}

// ── Cookie Helpers ─────────────────────────────────────────────────────────────

/**
 * Copenhagen Book cookie requirements:
 * - HttpOnly: only accessible server-side
 * - SameSite=Lax: "Lax should be preferred over Strict"
 * - Secure: HTTPS only in production
 * - Max-Age: "must be defined to persist cookies"
 * - Path=/: accessible from all routes
 */
export function setSessionCookie(res: NextResponse, sessionId: string): void {
  res.cookies.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge:   SESSION_TTL_SEC,
    path:     "/",
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge:   0,
    path:     "/",
  });
}

export async function getSessionIdFromCookies(): Promise<string | undefined> {
  return  (await cookies()).get("token")?.value;
}


// Fix: In Next.js 15, `cookies()` is async, so it must be awaited.
// Also, `cookies().get()` returns a RequestCookie object, not a string.
// Access the cookie value using `.value`.          
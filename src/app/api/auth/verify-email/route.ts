// app/api/auth/verify-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import {connect} from "@/lib/db/dbConfig";
import {User} from "@/lib/db/models/userModel";
import { EmailVerificationToken } from "@/lib/db/models/EmailVerificationToken";
import { hashToken } from "@/lib/auth/token";
import { invalidateAllUserSessions, createSession, setSessionCookie } from "@/lib/auth/sessions";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  const rawToken = req.nextUrl.searchParams.get("token");
  if (!rawToken) {
    return NextResponse.redirect(new URL("/login?error=invalid-token", req.url));
  }

  const tokenHash = hashToken(rawToken);
  await connect();

  const record = await EmailVerificationToken.findOne({ tokenHash }).populate("userId");
  if (!record) {
    return NextResponse.redirect(new URL("/login?error=invalid-token", req.url));
  }

  if (record.expiresAt < new Date()) {
    await record.deleteOne();
    return NextResponse.redirect(new URL("/login?error=token-expired", req.url));
  }

  const userId = record.userId._id ?? record.userId;
  const user   = await User.findById(userId);
  if (!user) {
    return NextResponse.redirect(new URL("/login?error=invalid-token", req.url));
  }

  // Atomic: verify email + delete token in one MongoDB session
  const dbSession = await mongoose.startSession();
  try {
    await dbSession.withTransaction(async () => {
      await User.updateOne({ _id: userId }, { emailVerified: true }, { session: dbSession });
      await EmailVerificationToken.deleteOne({ tokenHash }, { session: dbSession });
    });
  } finally {
    await dbSession.endSession();
  }

  // Copenhagen Book: "All sessions should be invalidated when email is verified,
  // then create a new one so the user stays signed in."
  await invalidateAllUserSessions(userId.toString());
  const sessionId = await createSession(userId.toString(), user.email, user.role);

  const response = NextResponse.redirect(new URL("/dashboard", req.url));
  setSessionCookie(response, sessionId);
  return response;
}
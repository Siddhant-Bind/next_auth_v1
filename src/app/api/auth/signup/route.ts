import { connect } from "@/lib/db/dbConfig";
import { User } from "@/lib/db/models/userModel";
import { NextRequest, NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth/csrf";
import { registerRateLimit } from "@/lib/utils/rateLimit";
import { signupSchema } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/auth/password";
import { generateExpiringToken } from "@/lib/auth/token";
import { EmailVerificationToken } from "@/lib/db/models/EmailVerificationToken";
import { sendVerificationEmail } from "@/lib/utils/mailer";
import mongoose from "mongoose";

export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { success } = await registerRateLimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { username, email, password } = parsed.data;

  await connect();

  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json(
      { message: "If that email is not registered, a verification link has been sent." },
      { status: 200 }   // ← 200 not 409, 409 leaks that the email exists
    );
  }

  const passwordHash                       = await hashPassword(password);
  const { rawToken, tokenHash, expiresAt } = generateExpiringToken(60 * 24);

  const dbSession = await mongoose.startSession();
  try {
    await dbSession.withTransaction(async () => {
      // ✅ Use index [0] instead of destructuring — fixes the never type error
      const users = await User.create(
        [{ username, email, passwordHash }],
        { session: dbSession }
      );
      const user = users[0];

      await EmailVerificationToken.create(
        [{ tokenHash, userId: user._id, email, expiresAt }],
        { session: dbSession }
      );
    });
  } finally {
    await dbSession.endSession();
  }

  try {
    await sendVerificationEmail({ to: email, name: username, token: rawToken });
  } catch (error) {
    console.error("Error sending verification email:", error);
  }

  return NextResponse.json(
    { message: "If that email is not registered, a verification link has been sent." },
    { status: 201 }
  );
}
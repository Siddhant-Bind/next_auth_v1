// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import {connect} from "@/lib/db/dbConfig";
import {User} from  "@/lib/db/models/userModel";
import { verifyPassword, DUMMY_HASH } from "@/lib/auth/password";
import { createSession, setSessionCookie } from "@/lib/auth/sessions";
import { validateOrigin } from "@/lib/auth/csrf";
import { loginRateLimit } from "@/lib/utils/rateLimit";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const { success } = await loginRateLimit.limit(`login:${ip}`);
  if (!success) {
    return NextResponse.json(
      { error: "Too many login attempts. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    // Copenhagen Book: "error messages should be vague and generic"
    return NextResponse.json({ error: "Incorrect email or password" }, { status: 401 });
  }

  const { email, password } = parsed.data;
  await connect();

  const user = await User.findOne({ email });

  if (!user || !user.passwordHash) {
    // Dummy hash to prevent timing attacks — response time must be same
    // whether user exists or not
    await verifyPassword("dummy", DUMMY_HASH);
    return NextResponse.json({ error: "Incorrect email or password" }, { status: 401 });
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return NextResponse.json({ error: "Incorrect email or password" }, { status: 401 });
  }

  if (!user.emailVerified) {
    return NextResponse.json(
      { error: "Please verify your email address before logging in." },
      { status: 403 }
    );
  }

  // Copenhagen Book: "always creating a new session when the user signs in"
  // prevents session fixation attacks
  const sessionId = await createSession(
    user._id.toString(),
    user.email,
    user.role
  );

  const response = NextResponse.json({ message: "Logged in successfully" });
  setSessionCookie(response, sessionId);
  return response;
}
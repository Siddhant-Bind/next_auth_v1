// lib/email/index.ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);
const FROM   = process.env.EMAIL_FROM!;
const APP    = process.env.NEXT_PUBLIC_APP_URL!;

export async function sendVerificationEmail(opts: {
  to:    string;
  name:  string;
  token: string;  // rawToken — goes into URL, never stored
}): Promise<void> {
  const url = `${APP}/api/auth/verify-email?token=${opts.token}`;
  console.log("Sending Mail ")
  await resend.emails.send({
    from:    FROM,
    to:      opts.to,
    subject: "Verify your email address",
    html: `
      <p>Hi ${opts.name},</p>
      <p>Click below to verify your email. This link expires in 24 hours.</p>
      <a href="${url}">${url}</a>
      <p>If you didn't create an account, ignore this email.</p>
    `,
  });
  console.log("Mail sent");
  
}

export async function sendPasswordResetEmail(opts: {
  to:    string;
  name:  string;
  token: string;  // rawToken — goes into URL, never stored
}): Promise<void> {
  const url = `${APP}/reset-password/${opts.token}`;
  // Copenhagen Book: Set Referrer-Policy on pages that include tokens in URLs
  await resend.emails.send({
    from:    FROM,
    to:      opts.to,
    subject: "Reset your password",
    html: `
      <p>Hi ${opts.name || "there"},</p>
      <p>Click below to reset your password. This link expires in 1 hour and can only be used once.</p>
      <a href="${url}">${url}</a>
      <p>If you didn't request this, ignore this email.</p>
    `,
  });
}
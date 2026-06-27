// lib/db/models/EmailVerificationToken.ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEmailVerificationToken extends Document {
  tokenHash: string;               // SHA-256(rawToken) — never store raw token
  userId:    mongoose.Types.ObjectId;
  email:     string;               // email being verified (important if user changes email mid-flow)
  expiresAt: Date;
  createdAt: Date;
}

const EmailVerificationTokenSchema = new Schema<IEmailVerificationToken>(
  {
    tokenHash: { type: String,               required: true, unique: true, index: true },
    userId:    { type: Schema.Types.ObjectId, required: true, ref: "User" },
    email:     { type: String,               required: true },
    expiresAt: { type: Date,                 required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// TTL index — MongoDB auto-deletes expired tokens (belt & suspenders)
EmailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const EmailVerificationToken: Model<IEmailVerificationToken> =
  mongoose.models.EmailVerificationToken ??
  mongoose.model<IEmailVerificationToken>(
    "EmailVerificationToken",
    EmailVerificationTokenSchema
  );
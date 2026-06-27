// lib/db/models/PasswordResetToken.ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPasswordResetToken extends Document {
  tokenHash: string;               // SHA-256(rawToken)
  userId:    mongoose.Types.ObjectId;
  expiresAt: Date;
  createdAt: Date;
}

const PasswordResetTokenSchema = new Schema<IPasswordResetToken>(
  {
    tokenHash: { type: String,               required: true, unique: true, index: true },
    userId:    { type: Schema.Types.ObjectId, required: true, ref: "User" },
    expiresAt: { type: Date,                 required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// TTL index — auto-delete expired tokens
PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetToken: Model<IPasswordResetToken> =
  mongoose.models.PasswordResetToken ??
  mongoose.model<IPasswordResetToken>("PasswordResetToken", PasswordResetTokenSchema);
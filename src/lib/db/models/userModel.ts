// lib/db/models/User.ts
import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole = "USER" | "MODERATOR" | "ADMIN" | "SUPER_ADMIN";

export interface IUser extends Document {
  _id:           mongoose.Types.ObjectId;
  username:      string;
  email:         string;         // unique, normalized to lowercase
  emailVerified: boolean;
  passwordHash:  string | null;  // null for OAuth-only users
  role:          UserRole;
  createdAt:     Date;
  updatedAt:     Date;
}

const UserSchema = new Schema<IUser>(
  {
    username:          { type: String,  required: true,  trim: true },
    email:         { type: String,  required: true,  unique: true, lowercase: true, trim: true },
    emailVerified: { type: Boolean, default: false },
    passwordHash:  { type: String,  default: null },
    role:          { type: String,  enum: ["USER","MODERATOR","ADMIN","SUPER_ADMIN"], default: "USER" },
  },
  {
    timestamps: true,  // adds createdAt + updatedAt automatically
  }
);

// Compound index for faster email lookups
UserSchema.index({ email: 1 }, { unique: true });

export const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>("User", UserSchema);



/*Since Next.js is a Edge time Framework , So it sometimes it does not recognize  whether it has connected to MongoDb earlier or not ,
 So we need to check for it if there exists a model 
*/
   
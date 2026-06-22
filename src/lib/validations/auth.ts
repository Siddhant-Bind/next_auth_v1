import { z } from "zod";

export const signupSchema = z.object({
    username : z.string().min(2).max(100).trim(),              // trim removes whitespaces from starting and ending of the string 
    email : z.email().max(255).toLowerCase().trim(),
    password : z.string().min(8, "Password must be at least 8 characters long").max(256, "At most 256 Characters").trim()

})

export const loginSchema = z.object({
  email:    z.email().toLowerCase().trim(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.email().toLowerCase().trim(),
});

export const resetPasswordSchema = z.object({
  token:    z.string().min(1),
  password: z.string().min(8).max(256),
});
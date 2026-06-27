// env.ts  (root — crashes at boot if any var is missing or wrong shape)
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    MONGODB_URI:                z.string().url(),
    REDIS_URL:                  z.string(),
    UPSTASH_REDIS_REST_URL:     z.string().url(),
    UPSTASH_REDIS_REST_TOKEN:   z.string().min(1),
    SESSION_SECRET:             z.string().min(64),
    RESEND_API_KEY:             z.string().startsWith("re_"),
    EMAIL_FROM:                 z.string().email(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
  },
  runtimeEnv: {
    MONGODB_URI:                process.env.MONGODB_URI,
    REDIS_URL:                  process.env.REDIS_URL,
    UPSTASH_REDIS_REST_URL:     process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN:   process.env.UPSTASH_REDIS_REST_TOKEN,
    SESSION_SECRET:             process.env.SESSION_SECRET,
    RESEND_API_KEY:             process.env.RESEND_API_KEY,
    EMAIL_FROM:                 process.env.EMAIL_FROM,
    NEXT_PUBLIC_APP_URL:        process.env.NEXT_PUBLIC_APP_URL,
  },
});
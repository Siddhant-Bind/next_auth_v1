// lib/auth/rate-limit.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url:   process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Login: 10 attempts / 15 min / IP
export const loginRateLimit = new Ratelimit({
  redis,
  limiter:  Ratelimit.slidingWindow(10, "15 m"),
  prefix:   "rl:login",
  analytics: true,
});

// Registration: 5 / hour / IP
export const registerRateLimit = new Ratelimit({
  redis,
  limiter:  Ratelimit.slidingWindow(5, "1 h"),
  prefix:   "rl:register",
  analytics: true,
});

// Email sending: 5 / hour / IP (strict — Copenhagen Book)
export const emailRateLimit = new Ratelimit({
  redis,
  limiter:  Ratelimit.slidingWindow(5, "1 h"),
  prefix:   "rl:email",
  analytics: true,
});
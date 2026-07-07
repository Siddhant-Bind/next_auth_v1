# auth_sessions

A production-ready, fully custom authentication and authorization system built with **Next.js 15+ App Router** — no Auth.js, no third-party auth library. Every security decision follows [The Copenhagen Book](https://thecopenhagenbook.com).

---

## What This Project Does

This is a standalone auth system that handles:

- User registration with email verification
- Secure login / logout with server-side sessions
- Forgot password + reset password flow
- Role-based access control (USER, MODERATOR, ADMIN, SUPER_ADMIN)
- CSRF protection on every mutating route
- IP-based rate limiting on all sensitive endpoints

---

## Tech Stack

| Layer| Technology | Purpose |
|------------------|---|---|
| Framework        | Next.js 15+ (App Router) | Full-stack, `proxy.ts` middleware |
| Language         | TypeScript | Type safety end-to-end |
| User Database    | MongoDB (Atlas) via Mongoose | Stores users, verification & reset tokens |
| Session Store    | Redis Cloud via ioredis | Stores sessions only — native TTL |
| Rate Limiting    | Upstash Redis + @upstash/ratelimit | IP-based sliding window limits |
| Password Hashing | argon2id | Copenhagen Book first choice |
| Token Generation | Node.js `crypto` (built-in) | 160-bit entropy, SHA-256 hashed before storage |
| Email            | Resend | Verification + password reset emails |
| Validation       | Zod | Schema validation on all API inputs |
| Env Validation   | @t3-oss/env-nextjs | Crashes at boot if any env var is missing |

---

## Architecture

```
MongoDB (Atlas)          Redis Cloud (ioredis)       Upstash Redis
─────────────────        ─────────────────────       ─────────────
users                    session:{sessionId}          rate limit keys
email_verification_      user_sessions:{userId}       rl:login:{ip}
  tokens                 (TTL: 30 days, sliding)      rl:register:{ip}
password_reset_tokens                                 rl:email:{ip}
(TTL index auto-cleans)
```

**MongoDB** → persistent, relational-ish data (users, tokens)  
**Redis Cloud** → ephemeral session data only, instant revocation via `DEL`  
**Upstash** → rate limiting only, HTTP-based so works anywhere  

---

## Project Structure

```
auth_sessions/
├── .env.local
├── env.ts                               ← type-safe env validation
├── next.config.ts
├── package.json
├── tsconfig.json
│
└── src/
    ├── proxy.ts                         ← runs on every request (Next.js 15.3+)
    │
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── globals.css
    │   │
    │   ├── (auth)/                      ← public pages, no session required
    │   │   ├── login/page.tsx
    │   │   ├── register/page.tsx
    │   │   ├── verify-email/page.tsx
    │   │   ├── forgot-password/page.tsx
    │   │   └── reset-password/[token]/page.tsx
    │   │
    │   ├── (protected)/                 ← all pages require valid session
    │   │   ├── layout.tsx
    │   │   ├── dashboard/page.tsx
    │   │   ├── settings/page.tsx
    │   │   └── admin/page.tsx           ← also requires ADMIN role
    │   │
    │   └── api/auth/
    │       ├── register/route.ts
    │       ├── login/route.ts
    │       ├── logout/route.ts
    │       ├── verify-email/route.ts
    │       ├── resend-verification/route.ts
    │       ├── forgot-password/route.ts
    │       └── reset-password/route.ts
    │
    ├── lib/
    │   ├── db/
    │   │   ├── dbConfig.ts              ← MongoDB singleton connection
    │   │   └── models/
    │   │       ├── userModel.ts
    │   │       ├── EmailVerificationToken.ts
    │   │       └── PasswordResetToken.ts
    │   │
    │   ├── auth/
    │   │   ├── session.ts               ← createSession / validateSession / invalidate*
    │   │   ├── password.ts              ← hashPassword / verifyPassword (argon2id)
    │   │   ├── token.ts                 ← generateToken / hashToken / generateExpiringToken
    │   │   ├── csrf.ts                  ← Origin header validation
    │   │   ├── rate-limit.ts            ← Upstash rate limiters
    │   │   └── getCurrentUser.ts        ← reads cookie → validates Redis session
    │   │
    │   ├── redis/
    │   │   └── redisClient.ts           ← ioredis singleton (sessions only)
    │   │
    │   ├── email/
    │   │   ├── sendEmail.ts
    │   │   └── templates/
    │   │       ├── verifyEmail.tsx
    │   │       └── resetPassword.tsx
    │   │
    │   ├── validations/
    │   │   └── authSchemas.ts           ← Zod schemas
    │   │
    │   └── permissions/
    │       └── rbac.ts                  ← hasPermission() + role definitions
    │
    └── components/
        ├── auth/
        │   ├── LoginForm.tsx
        │   ├── RegisterForm.tsx
        │   ├── ForgotPasswordForm.tsx
        │   └── ResetPasswordForm.tsx
        └── ui/
            ├── Button.tsx
            ├── Input.tsx
            └── PermissionGate.tsx
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works)
- Redis Cloud account (free tier — 30MB)
- Upstash account (free tier — 10k requests/day)
- Resend account (free tier — 100 emails/day)

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/auth_sessions.git
cd auth_sessions
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root:

```bash
# ── MongoDB ───────────────────────────────────────────────────────
MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/auth_sessions?retryWrites=true&w=majority"

# ── Redis Cloud (ioredis — sessions) ─────────────────────────────
REDIS_URL="redis://default:yourpassword@your-host.redns.redis-cloud.com:port"

# ── Upstash (rate limiting) ───────────────────────────────────────
UPSTASH_REDIS_REST_URL="https://xxxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="AXxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# ── Email ─────────────────────────────────────────────────────────
RESEND_API_KEY="re_xxxxxxxxxxxxxxxx"
EMAIL_FROM="noreply@yourdomain.com"

# ── App ───────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> Generate secrets with: `openssl rand -hex 32`

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Auth Flow Overview

### Sign Up
```
POST /api/auth/register
  → validate input (Zod)
  → rate limit (Upstash — 5/hour/IP)
  → hash password (argon2id)
  → generate email token (randomBytes(20) → SHA-256 stored)
  → save user + token atomically (Mongoose transaction)
  → send verification email (Resend)
```

### Email Verification
```
GET /api/auth/verify-email?token=RAW_TOKEN
  → SHA-256(rawToken) → lookup in MongoDB
  → mark emailVerified = true (atomic)
  → invalidate all existing sessions (Redis DEL)
  → create new session → set cookie
  → redirect to /dashboard
```

### Sign In
```
POST /api/auth/login
  → rate limit (Upstash — 10/15min/IP)
  → find user by email
  → argon2.verify() — constant-time comparison
  → check emailVerified
  → create NEW session in Redis (prevents session fixation)
  → set HttpOnly cookie
```

### Sign Out
```
POST /api/auth/logout
  → DEL session:{id} from Redis (instant revocation)
  → clear cookie (Max-Age=0)
```

### Forgot Password
```
POST /api/auth/forgot-password
  → rate limit (Upstash — 5/hour/IP)
  → find user (same response if not found — anti-enumeration)
  → delete old tokens + create new (1 hour expiry, SHA-256 stored)
  → send reset email (Resend)
```

### Reset Password
```
POST /api/auth/reset-password
  → SHA-256(rawToken) → lookup in MongoDB
  → check expiry
  → hash new password (argon2id)
  → update user + delete token (atomic)
  → invalidate ALL sessions for user (Redis)
```

---

## Security Decisions (Copenhagen Book)

| Decision | Implementation |
|---|---|
| Session ID entropy | `randomBytes(32)` = 256 bits (min required: 112) |
| Session storage | Redis only — never in MongoDB |
| Session TTL | 30 days sliding — refreshed if < 15 days remain |
| Session fixation | New session created on every login |
| Password algorithm | Argon2id — `memory: 19456`, `iterations: 2`, `parallelism: 1` |
| Timing attacks | Dummy hash runs even when user not found |
| Token storage | SHA-256 hashed before MongoDB — raw token never stored |
| Token reuse | Single-use — deleted immediately on use |
| Email enumeration | Same response whether email exists or not |
| CSRF | Origin header validated on every non-GET route |
| Cookie flags | `HttpOnly`, `Secure` (prod), `SameSite=Lax`, `Max-Age`, `Path=/` |
| Open redirect | `callbackUrl` accepted only if it starts with `/` |
| Rate limiting | Login: 10/15min · Register: 5/hr · Email: 5/hr (per IP) |

---

## API Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create account |
| GET | `/api/auth/verify-email?token=` | No | Verify email |
| POST | `/api/auth/login` | No | Sign in |
| POST | `/api/auth/logout` | Yes | Sign out |
| POST | `/api/auth/forgot-password` | No | Request reset link |
| POST | `/api/auth/reset-password` | No | Reset password with token |
| POST | `/api/auth/resend-verification` | No | Resend verification email |

---

## Roles & Permissions

| Role | Permissions |
|---|---|
| `USER` | Read + update own profile |
| `MODERATOR` | USER + read all users + moderate content |
| `ADMIN` | MODERATOR + update any user |
| `SUPER_ADMIN` | ADMIN + delete any user + manage system |

---

## Important Notes

**Next.js 15.3+ uses `proxy.ts` not `middleware.ts`**  
The file is at `src/proxy.ts` and exports `proxy` instead of `default`. This is a breaking rename introduced in Next.js 15.3.

**Two separate Redis connections**  
`ioredis` connects to Redis Cloud over TCP for sessions. `@upstash/redis` connects to Upstash over HTTP for rate limiting. They are completely independent.

**Mongoose singleton guard**  
All models use `mongoose.models.ModelName ?? mongoose.model(...)` to prevent the "Cannot overwrite model once compiled" error caused by Next.js HMR re-executing modules in development.

**MongoDB transactions require a replica set**  
MongoDB Atlas free tier (M0) supports replica sets. Local MongoDB single-node instances do not support transactions — use `mongod --replSet rs0` locally or use Atlas.

---

## Scripts

```bash
npm run dev      # start development server (http://localhost:3000)
npm run build    # compile for production
npm run start    # run production build
npm run lint     # ESLint
```

---

## License

MIT
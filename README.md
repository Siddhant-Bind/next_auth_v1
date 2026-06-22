This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.




auth_sessions/
├─ eslint.config.mjs
├─ next.config.ts
├─ package.json
├─ package-lock.json
├─ postcss.config.mjs
├─ tsconfig.json
├─ README.md
├─ .env.local
├─ env.ts                                ← type-safe env validation (t3-env)
│
├─ public/
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
│
└─ src/
   │
   ├─ middleware.ts                       ← MUST be here (src level), runs on every request
   │
   ├─ app/
   │  ├─ favicon.ico
   │  ├─ globals.css
   │  ├─ layout.tsx
   │  ├─ page.tsx
   │  │
   │  ├─ (auth)/                         ← Route group: no shared layout, public pages
   │  │  ├─ login/
   │  │  │  └─ page.tsx
   │  │  ├─ register/
   │  │  │  └─ page.tsx
   │  │  ├─ verify-email/
   │  │  │  └─ page.tsx
   │  │  ├─ forgot-password/
   │  │  │  └─ page.tsx
   │  │  └─ reset-password/
   │  │     └─ [token]/
   │  │        └─ page.tsx
   │  │
   │  ├─ (protected)/                    ← Route group: all pages here need a valid session
   │  │  ├─ layout.tsx                   ← checks session, redirects if not logged in
   │  │  ├─ dashboard/
   │  │  │  └─ page.tsx
   │  │  ├─ settings/
   │  │  │  └─ page.tsx
   │  │  └─ admin/                       ← also needs ADMIN role check
   │  │     └─ page.tsx
   │  │
   │  └─ api/
   │     └─ auth/
   │        ├─ register/
   │        │  └─ route.ts
   │        ├─ login/
   │        │  └─ route.ts
   │        ├─ logout/
   │        │  └─ route.ts
   │        ├─ verify-email/
   │        │  └─ route.ts
   │        ├─ resend-verification/
   │        │  └─ route.ts
   │        ├─ forgot-password/
   │        │  └─ route.ts
   │        └─ reset-password/
   │           └─ route.ts
   │
   ├─ lib/                               ← ALL server-side logic lives here
   │  │
   │  ├─ db/
   │  │  ├─ mongoose.ts                  ← MongoDB connection singleton (moved from src/db/)
   │  │  └─ models/
   │  │     ├─ userModel.ts              ← renamed from .js → .ts (moved from src/models/)
   │  │     ├─ emailVerificationToken.ts
   │  │     └─ passwordResetToken.ts
   │  │
   │  ├─ auth/
   │  │  ├─ session.ts                   ← createSession / validateSession / invalidate*
   │  │  ├─ password.ts                  ← hashPassword / verifyPassword (argon2id)
   │  │  ├─ tokens.ts                    ← generateToken / hashToken / generateExpiringToken
   │  │  ├─ csrf.ts                      ← Origin header validation
   │  │  ├─ rate-limit.ts                ← Upstash rate limiters
   │  │  └─ getCurrentUser.ts            ← server helper: reads cookie → validates session
   │  │
   │  ├─ redis/
   │  │  └─ redisClient.ts              ← ioredis singleton (sessions only)
   │  │
   │  ├─ email/
   │  │  ├─ sendEmail.ts                ← Resend wrapper
   │  │  └─ templates/
   │  │     ├─ verifyEmail.tsx
   │  │     └─ resetPassword.tsx
   │  │
   │  ├─ validations/
   │  │  └─ authSchemas.ts              ← all Zod schemas (register, login, reset, etc.)
   │  │
   │  └─ permissions/
   │     └─ rbac.ts                     ← Role-based access control + hasPermission()
   │
   └─ components/
      ├─ auth/
      │  ├─ LoginForm.tsx
      │  ├─ RegisterForm.tsx
      │  ├─ ForgotPasswordForm.tsx
      │  └─ ResetPasswordForm.tsx
      └─ ui/
         ├─ Button.tsx
         ├─ Input.tsx
         └─ PermissionGate.tsx
```
auth_sessions
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ postcss.config.mjs
├─ public
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ src
│  ├─ app
│  │  ├─ api
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ layout.tsx
│  │  └─ page.tsx
│  ├─ components
│  ├─ lib
│  │  ├─ db
│  │  │  ├─ dbConfig.ts
│  │  │  └─ models
│  │  │     └─ userModel.ts
│  │  └─ utils
│  └─ middleware.ts
└─ tsconfig.json

```
```
auth_sessions
├─ eslint.config.mjs
├─ next.config.ts
├─ package-lock.json
├─ package.json
├─ postcss.config.mjs
├─ public
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ src
│  ├─ app
│  │  ├─ api
│  │  │  └─ users
│  │  │     ├─ login
│  │  │     │  └─ route.ts
│  │  │     └─ signup
│  │  │        └─ route.ts
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ layout.tsx
│  │  ├─ page.tsx
│  │  └─ signup
│  │     └─ page.tsx
│  ├─ components
│  ├─ lib
│  │  ├─ db
│  │  │  ├─ dbConfig.ts
│  │  │  ├─ models
│  │  │  │  └─ userModel.ts
│  │  │  └─ redisConfig.ts
│  │  ├─ utils
│  │  │  ├─ mailer.ts
│  │  │  └─ rateLimit.ts
│  │  └─ validations
│  │     └─ auth.ts
│  └─ middleware.ts
└─ tsconfig.json

```
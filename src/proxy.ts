// src/proxy.ts
import { NextRequest, NextResponse } from "next/server"
import { validateSession } from "@/lib/auth/sessions"

const PUBLIC_ROUTES   = ["/", "/login", "/register", "/verify-email", "/forgot-password"]
const PUBLIC_PREFIXES = ["/_next/", "/favicon.ico", "/api/auth/", "/public/"]
const ADMIN_ROUTES    = ["/admin"]

export async function proxy(req: NextRequest) {   // ← "proxy" not "default"
  const { pathname } = req.nextUrl

  if (
    PUBLIC_ROUTES.includes(pathname) ||
    PUBLIC_PREFIXES.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/reset-password")
  ) {
    return NextResponse.next()
  }

  const sessionId = req.cookies.get("session")?.value
  const session   = sessionId ? await validateSession(sessionId) : null

  if (!session) {
    const url = new URL("/login", req.url)
    if (pathname.startsWith("/")) {
      url.searchParams.set("callbackUrl", pathname)
    }
    return NextResponse.redirect(url)
  }

  if (["/login", "/register"].includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  if (ADMIN_ROUTES.some((r) => pathname.startsWith(r))) {
    if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/403", req.url))
    }
  }

  const headers = new Headers(req.headers)
  headers.set("x-user-id",    session.userId)
  headers.set("x-user-role",  session.role)
  headers.set("x-user-email", session.email)

  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
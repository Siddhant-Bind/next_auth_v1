import { NextRequest } from "next/server";

export function validateOrigin(req: NextRequest): boolean {
  
  if (req.method === "GET") return true;
  
  const origin      = req.headers.get("origin");
  const host        = req.headers.get("host");
  const forwardedHost = req.headers.get("x-forwarded-host");
  const expectedHost = forwardedHost ?? host;
  

  // Copenhagen Book: "If the Origin header is not included, do not allow the request"
  if (!origin || !expectedHost) return false;

  try {
    return new URL(origin).host === expectedHost;
  } catch {
    return false;
  }
}

// Use in every mutating API route:
// if (!validateOrigin(req)) {
//   return NextResponse.json({ error: "Forbidden" }, { status: 403 });
// }
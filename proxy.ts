/*
import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  //！ THIS IS NOT SECURE!
  //！ This is the recommended approach to optimistically redirect users
  //！ We recommend handling auth checks in each page/route
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"] // Specify the routes the middleware applies to
};
*/

import { NextRequest, NextResponse } from "next/server";
import arcjet, { detectBot } from "@arcjet/next";
import { isSpoofedBot } from "@arcjet/inspect";
import { env } from "./lib/env";
import { getSessionCookie } from "better-auth/cookies";

// Initialize Arcjet outside the proxy function so it doesn't re-initialize on every request
const aj = arcjet({
  key: env.ARCJET_KEY!,
  rules: [
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE", "CATEGORY:MONITOR", "CATEGORY:PREVIEW", "STRIPE_WEBHOOK"]
    })
  ]
});

// In Next.js 16, export a named `proxy` function
export async function proxy(req: NextRequest) {
  // ------------------------------------------------------------------
  // 1. ARCJET BOT PROTECTION (Run this first to save resources)
  // ------------------------------------------------------------------
  const decision = await aj.protect(req);

  if (decision.isDenied()) {
    if (decision.reason.isBot()) {
      return NextResponse.json(
        { error: "No bots allowed", reason: "BOT is detected" },
        { status: 403 }
      );
    } else {
      return NextResponse.json(
        {
          error: "Forbidden",
          reason: "Access denied. If you think is a mistake, contact support."
        },
        { status: 403 }
      );
    }
  }

  if (decision.results.some(isSpoofedBot)) {
    return NextResponse.json(
      { error: "Forbidden", reason: decision.reason },
      { status: 403 }
    );
  }

  // ------------------------------------------------------------------
  // 2. BETTER AUTH SESSION CHECK
  // ------------------------------------------------------------------
  // Apply auth checks only to protected routes
  const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");

  if (isAdminRoute) {
    const sessionCookie = getSessionCookie(req);

    // Optimistic redirect: if no cookie is present, bounce them to login
    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // ------------------------------------------------------------------
  // 3. ALLOW REQUEST TO PROCEED
  // ------------------------------------------------------------------
  return NextResponse.next();
}

// ------------------------------------------------------------------
// 4. NEXT.JS 16 MATCHER CONFIGURATION
// ------------------------------------------------------------------

export const config = {
  // Exclude static files so you don't waste Arcjet requests or proxy execution time
  // on things like images, CSS, and metadata files.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|api/auth|api/webhook/stripe).*)"
  ]
};

//? Second Method:
//? combine Arcjet with built-in Next.js middleware(createMiddleware)
//? for more complex use case like consolidating multiple middleware into one.
//? This is useful if you want to run Arcjet bot protection alongside other custom logic in a single middleware function.

/**
import { NextRequest, NextResponse } from "next/server";
import arcjet, { createMiddleware, detectBot } from "@arcjet/next";
import { env } from "./lib/env";
import { getSessionCookie } from "better-auth/cookies";

const aj = arcjet({
  key: env.ARCJET_KEY!,
  rules: [
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE", "CATEGORY:MONITOR", "CATEGORY:PREVIEW"],
    }),
  ],
});

//! 1. Define your custom auth logic as a standalone function
async function myAuthMiddleware(req: NextRequest) {
  const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");

  if (isAdminRoute) {
    const sessionCookie = getSessionCookie(req);
    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }
  return NextResponse.next();
}

//! 2. Wrap your custom logic inside Arcjet's createMiddleware
export const proxy = createMiddleware(aj, myAuthMiddleware);

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'],
};
 */

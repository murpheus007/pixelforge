import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const hasClerkKeys =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !== "pk_test_placeholder" &&
  process.env.CLERK_SECRET_KEY &&
  process.env.CLERK_SECRET_KEY !== "sk_test_placeholder";

export default async function middleware(request: NextRequest) {
  if (hasClerkKeys) {
    // Dynamically import Clerk middleware only when keys are configured
    const { clerkMiddleware } = await import("@clerk/nextjs/server");
    const handler = clerkMiddleware({
      publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!,
    });
    return handler(request, {} as never) as NextResponse;
  }
  // No Clerk keys — pass through
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};

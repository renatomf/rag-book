import { clerkClient, clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

const isAuthRoute = createRouteMatcher("/user(.*)")
const isPlatformRoute = createRouteMatcher("/platform(.*)")
const isApiRoute = createRouteMatcher("/api/graphql(.*)")

export default clerkMiddleware( async (auth, request: NextRequest) => {
  if (isApiRoute(request)) {
    return;
  }

  const { userId } = await auth();
  const clerk = await clerkClient()

  if (isAuthRoute(request) && !userId) {
    return NextResponse.redirect(new URL("/", request.url))
  }

  if (isPlatformRoute(request)) {
    if (!userId) {
      return NextResponse.redirect(new URL("/", request.url))
    }

    const user = await clerk.users.getUser(userId)

    const role = user.privateMetadata.role as string

    if (role !== "PLATFORM_ADMIN") {
      return NextResponse.redirect(new URL("/not-authorized", request.url))
    }
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for Clerk's auto-proxy path
    '/__clerk/:path*',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};

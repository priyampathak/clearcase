import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const { pathname } = request.nextUrl;

  // Extract potential firm slug from hostname
  const firmSlug = extractFirmSlug(hostname);

  console.log('🔍 Middleware:', {
    hostname,
    pathname,
    firmSlug,
  });

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/features', '/pricing'];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Main website (www or no subdomain)
  if (!firmSlug) {
    // This is the main marketing site (www.clearcase.com or clearcase.com)

    // Allow access to public routes
    if (isPublicRoute) {
      return NextResponse.next();
    }

    // Redirect any other routes to login
    if (
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/cases') ||
      pathname.startsWith('/clients')
    ) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // Firm subdomain detected (e.g., mehra-associates.clearcase.com)
  // TODO: Add authentication check here using NextAuth
  // For now, allow access to firm routes

  // If accessing root of subdomain, redirect to dashboard
  if (pathname === '/') {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // Allow access to auth routes on subdomain
  if (pathname === '/login' || pathname === '/signup') {
    return NextResponse.next();
  }

  // For now, allow all dashboard routes
  // TODO: Add proper authentication middleware
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/cases') ||
    pathname.startsWith('/clients')
  ) {
    // Store firm slug in header for downstream use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-firm-slug', firmSlug);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

function extractFirmSlug(hostname: string): string | null {
  // Remove port if present
  const host = hostname.split(':')[0];

  // For local development
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    // Format: mehra-associates.localhost
    const parts = host.split('.');
    if (parts.length >= 2 && parts[0] !== 'localhost' && parts[0] !== 'www') {
      return parts[0];
    }
    return null;
  }

  // For production (e.g., mehra-associates.clearcase.com)
  const parts = host.split('.');
  if (parts.length >= 3) {
    const subdomain = parts[0];
    if (subdomain !== 'www') {
      return subdomain;
    }
  }

  return null;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (handled separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

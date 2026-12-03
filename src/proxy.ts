import { NextResponse, type NextRequest } from 'next/server';

/**
 * Forwards the exact requested path and query string to protected layouts
 * so server-side login redirects preserve the user's destination callbackUrl.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const fullPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  requestHeaders.set('x-pathname', fullPath);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/account',
    '/account/:path*',
    '/checkout',
    '/checkout/:path*',
    '/orders',
    '/orders/:path*',
    '/wishlist',
    '/wishlist/:path*',
    '/admin',
    '/admin/:path*',
  ],
};

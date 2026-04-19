import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { hasAccess } from '@/lib/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'handloom-pro-erp-super-secret-2026';

const protectedRoutes = ['/dashboard', '/users', '/employees', '/access-denied'];

function decodeToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { role: string };
  } catch {
    return null;
  }
}

function getBasePath(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  return '/' + segments[0];
}

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const pathname = request.nextUrl.pathname;

  // Always allow the access-denied page itself
  if (pathname === '/access-denied') {
    return NextResponse.next();
  }

  const isProtected = protectedRoutes.some(route =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // No token → redirect to login
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Decode token and check RBAC
  const decoded = decodeToken(token);
  if (!decoded) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  const basePath = getBasePath(pathname);
  if (!hasAccess(decoded.role, basePath)) {
    const deniedUrl = new URL('/access-denied', request.url);
    // Pass the attempted path so the denied page can show context
    deniedUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(deniedUrl);
  }

  return NextResponse.next();
}

export const config = {
  proxy: [
    '/dashboard/:path*',
    '/users/:path*',
    '/employees/:path*',
    '/access-denied',
  ],
};

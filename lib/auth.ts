import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'handloom-pro-erp-super-secret-2026';

export interface DecodedUser {
  id: number;
  username: string;
  email: string;
  role: string;
}

export function generateToken(user: any): string {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export async function verifyToken(req: NextRequest): Promise<DecodedUser | null> {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET) as DecodedUser;
  } catch {
    return null;
  }
}

export type UserRole = 'admin' | 'manager' | 'clerk' | 'employee';

export function isAdmin(role: string): boolean {
  return role === 'admin';
}

// Role hierarchy (higher index = more access)
const ROLE_LEVEL: Record<UserRole, number> = {
  employee: 0,
  clerk: 1,
  manager: 2,
  admin: 3,
};

// Route permission: minimum role level required
const ROUTE_PERMISSIONS: Record<string, number> = {
  '/dashboard': ROLE_LEVEL.employee,
  '/employees': ROLE_LEVEL.clerk,
  '/users': ROLE_LEVEL.admin,
};

export function hasAccess(role: string, path: string): boolean {
  const userLevel = ROLE_LEVEL[role as UserRole] ?? -1;
  const requiredLevel = ROUTE_PERMISSIONS[path] ?? ROLE_LEVEL.employee;
  return userLevel >= requiredLevel;
}

export function hasRole(role: string, minRole: UserRole): boolean {
  return (ROLE_LEVEL[role as UserRole] ?? -1) >= ROLE_LEVEL[minRole];
}

export async function getCurrentUser(): Promise<DecodedUser | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get('token')?.value;

  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET) as DecodedUser;
  } catch {
    return null;
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ users: [], employees: [] });
    }

    const searchTerm = `%${query}%`;
    const isAdmin = user.role === 'admin';

    const results: { users?: any[]; employees: any[] } = { employees: [] };

    // Search employees (any authenticated user can search)
    const [employees] = await pool.query(
      `SELECT id, employee_id, name, phone_number, national_id, status 
       FROM employees 
       WHERE name LIKE ? OR employee_id LIKE ? OR national_id LIKE ?
       ORDER BY name ASC
       LIMIT 20`,
      [searchTerm, searchTerm, searchTerm]
    );
    results.employees = employees as any[];

    // Search users (only admins)
    if (isAdmin) {
      const [users] = await pool.query(
        `SELECT id, username, email, role, status 
         FROM users 
         WHERE username LIKE ? OR email LIKE ?
         ORDER BY username ASC
         LIMIT 20`,
        [searchTerm, searchTerm]
      );
      results.users = users as any[];
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Failed to search' },
      { status: 500 }
    );
  }
}

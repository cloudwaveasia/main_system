import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      'SELECT * FROM employees WHERE id = ?', [id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('GET /api/employees/[id] error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      first_name,
      middle_name,
      last_name,
      personal_email,
      company_email,
      birthday,
      address,
      phone_number,
      emergency_phone,
      national_id,
      supervisor_id,
      department_id,
      status,
    } = await req.json();

    if (!first_name || !last_name) {
      return NextResponse.json(
        { error: 'First name and last name are required' },
        { status: 400 }
      );
    }

    // Check if national ID already exists (excluding current employee)
    if (national_id) {
      const [existing]: any = await pool.execute(
        'SELECT id FROM employees WHERE national_id = ? AND id != ?',
        [national_id, id]
      );
      if (existing.length > 0) {
        return NextResponse.json({ error: 'National ID already exists' }, { status: 400 });
      }
    }

    // Check if company email already exists (excluding current employee)
    if (company_email) {
      const [existing]: any = await pool.execute(
        'SELECT id FROM employees WHERE company_email = ? AND id != ?',
        [company_email, id]
      );
      if (existing.length > 0) {
        return NextResponse.json({ error: 'Company email already exists' }, { status: 400 });
      }
    }

    // Generate full name
    const fullName = `${first_name}${middle_name ? ` ${middle_name}` : ''} ${last_name}`.trim();

    await pool.execute(
      `UPDATE employees SET
        name = ?,
        first_name = ?,
        middle_name = ?,
        last_name = ?,
        personal_email = ?,
        company_email = ?,
        birthday = ?,
        address = ?,
        phone_number = ?,
        emergency_phone = ?,
        national_id = ?,
        supervisor_id = ?,
        department_id = ?,
        status = ?
      WHERE id = ?`,
      [
        fullName,
        first_name,
        middle_name || null,
        last_name,
        personal_email || null,
        company_email || null,
        birthday || null,
        address || null,
        phone_number || null,
        emergency_phone || null,
        national_id || null,
        supervisor_id || null,
        department_id || null,
        status || 'active',
        id,
      ]
    );

    await pool.execute(
      'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
      [user.id, 'update_employee', `Updated employee ID ${id}`]
    );

    return NextResponse.json({ message: 'Employee updated successfully' });
  } catch (error: any) {
    console.error('PUT /api/employees/[id] error:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Duplicate entry' }, { status: 400 });
    }

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await pool.execute('DELETE FROM employees WHERE id = ?', [id]);

    await pool.execute(
      'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
      [user.id, 'delete_employee', `Deleted employee ID ${id}`]
    );

    return NextResponse.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/employees/[id] error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

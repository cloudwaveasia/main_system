import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { generateSecurePassword, generateUsername } from '@/lib/password-utils';
import bcrypt from 'bcryptjs';

// Generate auto employee ID: EMP-0001, EMP-0002, etc.
async function generateEmployeeId(): Promise<string> {
  const [rows]: any = await pool.execute(
    "SELECT COUNT(*) as count FROM employees"
  );
  const count = (rows[0].count as number) + 1;
  return `EMP-${String(count).padStart(4, '0')}`;
}

export async function GET(req: NextRequest) {
  try {
    const user = await verifyToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows] = await pool.execute(
      'SELECT * FROM employees ORDER BY created_at DESC'
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error('GET /api/employees error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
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
      profile_picture,
      supervisor_id,
      department_id,
      create_user_account,
      user_role,
    } = await req.json();

    if (!first_name || !last_name) {
      return NextResponse.json(
        { error: 'First name and last name are required' },
        { status: 400 }
      );
    }

    // Generate auto employee ID
    const employee_id = await generateEmployeeId();

    // Check if national ID already exists
    if (national_id) {
      const [existing]: any = await pool.execute(
        'SELECT id FROM employees WHERE national_id = ?',
        [national_id]
      );
      if (existing.length > 0) {
        return NextResponse.json({ error: 'National ID already exists' }, { status: 400 });
      }
    }

    // Check if company email already exists
    if (company_email) {
      const [existing]: any = await pool.execute(
        'SELECT id FROM employees WHERE company_email = ?',
        [company_email]
      );
      if (existing.length > 0) {
        return NextResponse.json({ error: 'Company email already exists' }, { status: 400 });
      }
    }

    let userId = null;
    let generatedPassword = null;

    // Generate full name for backward compatibility
    const fullName = `${first_name}${middle_name ? ` ${middle_name}` : ''} ${last_name}`.trim();

    // Create user account if requested
    if (create_user_account && company_email) {
      generatedPassword = generateSecurePassword(12);
      const username = generateUsername(company_email, first_name, last_name);
      const password_hash = await bcrypt.hash(generatedPassword, 10);
      const role = user_role || 'employee';

      try {
        const [result]: any = await pool.execute(
          'INSERT INTO users (username, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
          [username, company_email, password_hash, role, 'active']
        );
        userId = result.insertId;
      } catch (error: any) {
        if (error.code === 'ER_DUP_ENTRY') {
          return NextResponse.json(
            { error: 'Email already exists in system' },
            { status: 400 }
          );
        }
        throw error;
      }
    }

    const [result]: any = await pool.execute(
      `INSERT INTO employees 
       (employee_id, name, first_name, middle_name, last_name, personal_email, company_email, birthday, address, phone_number, emergency_phone, national_id, profile_picture, supervisor_id, department_id, user_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_id,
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
        profile_picture || null,
        supervisor_id || null,
        department_id || null,
        userId || null,
      ]
    );

    await pool.execute(
      'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
      [
        user.id,
        'create_employee',
        `Created employee ${first_name} ${last_name} (${employee_id})${userId ? ` with user account` : ''}`,
      ]
    );

    return NextResponse.json(
      {
        id: result.insertId,
        employee_id,
        user_id: userId,
        generated_password: generatedPassword,
        message: 'Employee created successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/employees error:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Employee with this ID already exists' }, { status: 400 });
    }

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' }, { status: 400 });
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
    }

    // Get employee info
    const [rows]: any = await pool.execute(
      'SELECT employee_id, profile_picture FROM employees WHERE id = ?', [id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    const employee_id = rows[0].employee_id;
    const oldProfilePicture = rows[0].profile_picture;
    const ext = file.name.split('.').pop();
    const fileName = `${employee_id}.${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'employees');
    const filePath = path.join(uploadDir, fileName);

    // Ensure upload directory exists
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch {}

    // Delete old file if exists
    if (oldProfilePicture) {
      const oldFilePath = path.join(process.cwd(), 'public', oldProfilePicture);
      try {
        await unlink(oldFilePath);
      } catch {}
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Update employee record
    const profilePicture = `/uploads/employees/${fileName}`;
    await pool.execute(
      'UPDATE employees SET profile_picture = ? WHERE id = ?',
      [profilePicture, id]
    );

    return NextResponse.json({
      message: 'File uploaded successfully',
      url: profilePicture,
    });
  } catch (error) {
    console.error('POST /api/employees/[id]/upload error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

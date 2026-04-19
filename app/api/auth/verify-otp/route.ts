import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    // Find OTP in database
    const [rows] = await pool.execute(
      'SELECT id, otp, expires_at FROM password_reset_otps WHERE email = ? AND otp = ?',
      [email, otp]
    );

    const results = rows as any[];

    if (results.length === 0) {
      return NextResponse.json(
        { error: 'Invalid OTP' },
        { status: 400 }
      );
    }

    const otpRecord = results[0];

    // Check if OTP has expired
    if (new Date(otpRecord.expires_at) < new Date()) {
      // Delete expired OTP
      await pool.execute('DELETE FROM password_reset_otps WHERE id = ?', [otpRecord.id]);

      return NextResponse.json(
        { error: 'OTP has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // OTP is valid - delete it to prevent reuse
    await pool.execute('DELETE FROM password_reset_otps WHERE id = ?', [otpRecord.id]);

    return NextResponse.json(
      { message: 'OTP verified successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify OTP. Please try again.' },
      { status: 500 }
    );
  }
}

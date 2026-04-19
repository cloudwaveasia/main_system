import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,  // 10 seconds
  socketTimeout: 10000,    // 10 seconds
  debug: true,
  logger: true,
});

// Verify connection on startup
transporter.verify(function (error) {
  if (error) {
    console.error('SMTP Connection Error:', error);
  } else {
    console.log('SMTP server is ready to take our messages');
  }
});

export async function sendPasswordResetEmail(email: string, otp: string) {
  const mailOptions = {
    from: `"Handloom Pro" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
    to: email,
    subject: 'Password Reset OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3da462;">Password Reset Request</h2>
        <p>You have requested to reset your password. Use the following OTP to proceed:</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h1 style="color: #3da462; text-align: center; letter-spacing: 8px; margin: 0;">${otp}</h1>
        </div>
        <p>This OTP will expire in <strong>15 minutes</strong>.</p>
        <p>If you did not request this password reset, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="color: #6b7280; font-size: 12px;">Handloom Pro ERP System</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

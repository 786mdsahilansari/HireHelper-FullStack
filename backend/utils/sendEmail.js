const nodemailer = require('nodemailer');

/**
 * Send email using NodeMailer
 * @param {Object} options - Email options (to, subject, text, html)
 */
const sendEmail = async (options) => {
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports like 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    // Verify connection
    await transporter.verify();

    // Email options
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('❌ Email sending failed:');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    throw new Error(`Email could not be sent: ${error.message}`);
  }
};

/**
 * Send OTP email
 * @param {String} email - Recipient email
 * @param {String} name - Recipient name
 * @param {String} otp - OTP code
 */
const sendOTPEmail = async (email, name, otp) => {
  const subject = 'Your OTP for HireHelper Registration';
  
  const text = `Hello ${name},\n\nYour OTP for HireHelper registration is: ${otp}\n\nThis OTP will expire in 10 minutes.\n\nIf you didn't request this, please ignore this email.\n\nBest regards,\nHireHelper Team`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4169E1;">Welcome to HireHelper!</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>Thank you for signing up! Please use the following OTP to verify your email address:</p>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
        <h1 style="color: #4169E1; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
      </div>
      
      <p style="color: #666;">This OTP will expire in <strong>10 minutes</strong>.</p>
      <p style="color: #666;">If you didn't request this code, please ignore this email.</p>
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      
      <p style="color: #9ca3af; font-size: 12px;">
        This is an automated email. Please do not reply to this message.
      </p>
    </div>
  `;
  
  await sendEmail({
    to: email,
    subject,
    text,
    html
  });
};

/**
 * Send Password Reset email
 * @param {String} email - Recipient email
 * @param {String} name - Recipient name
 * @param {String} otp - Reset OTP code
 */
const sendPasswordResetEmail = async (email, name, otp) => {
  const subject = 'Reset Your HireHelper Password';
  
  const text = `Hello ${name},\n\nWe received a request to reset your HireHelper password.\n\nYour password reset OTP is: ${otp}\n\nThis OTP will expire in 10 minutes.\n\nIf you didn't request this, please ignore this email and your password will remain unchanged.\n\nBest regards,\nHireHelper Team`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4169E1;">Password Reset Request</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>We received a request to reset your HireHelper password.</p>
      
      <p>Please use the following OTP to reset your password:</p>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
        <h1 style="color: #4169E1; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
      </div>
      
      <p style="color: #666;">This OTP will expire in <strong>10 minutes</strong>.</p>
      <p style="color: #666;">If you didn't request this password reset, please ignore this email and your password will remain unchanged.</p>
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      
      <p style="color: #9ca3af; font-size: 12px;">
        This is an automated email. Please do not reply to this message.
      </p>
    </div>
  `;
  
  await sendEmail({
    to: email,
    subject,
    text,
    html
  });
};

/**
 * Send Change Password OTP email
 * @param {String} email - Recipient email
 * @param {String} name - Recipient name
 * @param {String} otp - OTP code for password change verification
 */
const sendChangePasswordOTPEmail = async (email, name, otp) => {
  const subject = 'Verify Your Password Change - HireHelper';
  
  const text = `Hello ${name},\n\nWe received a request to change your HireHelper account password.\n\nYour verification OTP is: ${otp}\n\nThis OTP will expire in 10 minutes.\n\nIf you didn't request this change, please secure your account immediately.\n\nBest regards,\nHireHelper Team`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4169E1;">Password Change Verification</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>We received a request to change your HireHelper account password.</p>
      
      <p>Please use the following OTP to verify this change:</p>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
        <h1 style="color: #4169E1; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
      </div>
      
      <p style="color: #666;">This OTP will expire in <strong>10 minutes</strong>.</p>
      <p style="color: #dc2626; font-weight: 500;">If you didn't request this password change, please secure your account immediately by changing your password.</p>
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      
      <p style="color: #9ca3af; font-size: 12px;">
        This is an automated email. Please do not reply to this message.
      </p>
    </div>
  `;
  
  await sendEmail({
    to: email,
    subject,
    text,
    html
  });
};

module.exports = { sendEmail, sendOTPEmail, sendPasswordResetEmail, sendChangePasswordOTPEmail };


const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    await transporter.verify();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully to:', options.to);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw new Error(`Email could not be sent: ${error.message}`);
  }
};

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

const sendTaskCreatedEmail = async (email, name, taskTitle) => {
  const subject = 'Your Task was Posted Successfully - HireHelper';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #4f46e5;">Task Posted!</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>Your task "<strong>${taskTitle}</strong>" is now live on HireHelper.</p>
      <p>We'll notify you as soon as someone requests to help.</p>
    </div>
  `;
  await sendEmail({ to: email, subject, html, text: `Hello ${name}, your task "${taskTitle}" was posted successfully.` });
};

const sendRequestReceivedEmail = async (email, ownerName, applicantName, taskTitle) => {
  const subject = 'New Request Received - HireHelper';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #4f46e5;">New Help Request!</h2>
      <p>Hello <strong>${ownerName}</strong>,</p>
      <p><strong>${applicantName}</strong> has requested to help with your task: "<strong>${taskTitle}</strong>".</p>
      <p>Visit your dashboard to view the request.</p>
    </div>
  `;
  await sendEmail({ to: email, subject, html, text: `Hello ${ownerName}, ${applicantName} has requested to help with "${taskTitle}".` });
};

const sendRequestAcceptedEmail = async (email, applicantName, ownerName, taskTitle) => {
  const subject = 'Your Request was Accepted! - HireHelper';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #10b981;">Request Accepted!</h2>
      <p>Hello <strong>${applicantName}</strong>,</p>
      <p>Good news! <strong>${ownerName}</strong> accepted your request to help with "<strong>${taskTitle}</strong>".</p>
      <p>Please coordinate with the owner to complete the task.</p>
    </div>
  `;
  await sendEmail({ to: email, subject, html, text: `Hello ${applicantName}, your request for "${taskTitle}" was accepted by ${ownerName}.` });
};

const sendTaskCompletedEmail = async (email, name, taskTitle) => {
  const subject = 'Task Marked as Completed - HireHelper';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #4f46e5;">Task Completed!</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>The task "<strong>${taskTitle}</strong>" has been marked as completed.</p>
      <p>If you are the owner, you can now proceed with the payment.</p>
    </div>
  `;
  await sendEmail({ to: email, subject, html, text: `Hello ${name}, the task "${taskTitle}" is completed.` });
};

const sendPaymentSuccessEmail = async (email, name, amount, taskTitle) => {
  const subject = 'Payment Successful - HireHelper';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #10b981;">Payment Received!</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>A payment of <strong>₹${amount}</strong> for the task "<strong>${taskTitle}</strong>" was successful.</p>
      <p>Thank you for using HireHelper!</p>
    </div>
  `;
  await sendEmail({ to: email, subject, html, text: `Hello ${name}, payment of ₹${amount} for "${taskTitle}" was successful.` });
};

module.exports = {
  sendEmail,
  sendOTPEmail,
  sendPasswordResetEmail,
  sendChangePasswordOTPEmail,
  sendTaskCreatedEmail,
  sendRequestReceivedEmail,
  sendRequestAcceptedEmail,
  sendTaskCompletedEmail,
  sendPaymentSuccessEmail
};

const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('Testing email configuration...\n');
console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '****' + process.env.EMAIL_PASS.slice(-4) : 'NOT SET');
console.log('\n');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

transporter.verify()
  .then(() => {
    console.log('✅ Email configuration is correct!');
    console.log('✅ Ready to send emails');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Email configuration error:');
    console.error('Error:', error.message);
    console.error('\nPossible issues:');
    console.error('1. Gmail App Password is incorrect');
    console.error('2. 2-Step Verification not enabled');
    console.error('3. Less secure app access blocked');
    console.error('\nHow to fix:');
    console.error('1. Go to: https://myaccount.google.com/security');
    console.error('2. Enable 2-Step Verification');
    console.error('3. Generate App Password for "Mail"');
    console.error('4. Update EMAIL_PASS in .env file');
    process.exit(1);
  });

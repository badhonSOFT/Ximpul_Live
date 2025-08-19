// Simple test script to verify email sending to hello@sohub.com.bd
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'ximpulshop@gmail.com',
    pass: 'grnj yivy gcmd dknp'
  }
});

async function testSohubEmail() {
  try {
    console.log('Testing email to hello@sohub.com.bd...');
    
    const info = await transporter.sendMail({
      from: '"Ximpul Shop" <ximpulshop@gmail.com>',
      to: 'hello@sohub.com.bd',
      subject: 'Test Email - Ximpul System Verification',
      text: 'This is a test email to verify that hello@sohub.com.bd can receive emails from the Ximpul system. If you receive this, the email configuration is working correctly.',
      html: `
        <h2>Test Email - Ximpul System</h2>
        <p>This is a test email to verify that <strong>hello@sohub.com.bd</strong> can receive emails from the Ximpul system.</p>
        <p>If you receive this email, the configuration is working correctly.</p>
        <p>Time sent: ${new Date().toISOString()}</p>
      `
    });

    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    
  } catch (error) {
    console.error('❌ Failed to send test email:', error);
  }
}

testSohubEmail();
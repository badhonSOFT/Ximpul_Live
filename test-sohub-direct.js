import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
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
    console.log('Testing direct email to hello@sohub.com.bd...');
    
    const info = await transporter.sendMail({
      from: '"Ximpul Shop" <ximpulshop@gmail.com>',
      to: 'hello@sohub.com.bd',
      subject: 'Test Email - Direct Send',
      text: 'This is a direct test email to hello@sohub.com.bd',
      html: '<p>This is a direct test email to <strong>hello@sohub.com.bd</strong></p>'
    });
    
    console.log('✅ Email sent successfully:', info.messageId);
    console.log('Response:', info.response);
  } catch (error) {
    console.error('❌ Failed to send email:', error.message);
    console.error('Full error:', error);
  }
}

testSohubEmail();
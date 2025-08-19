// Simple server for sending emails
import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import bodyParser from 'body-parser';
import fetch from 'node-fetch';

const app = express();

// Configure CORS to allow requests from any origin
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

app.use(bodyParser.json());

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'ximpulshop@gmail.com',
    pass: 'grnj yivy gcmd dknp'
  },
  pool: true,
  maxConnections: 5,
  rateDelta: 20000,
  rateLimit: 5
});

// Backup email service using EmailJS API
const sendViaEmailJS = async (to, subject, html) => {
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: 'service_ximpul',
        template_id: 'template_order',
        user_id: 'your_emailjs_user_id',
        template_params: {
          to_email: to,
          subject: subject,
          message_html: html
        }
      })
    });
    return response.ok;
  } catch (error) {
    console.error('EmailJS backup failed:', error);
    return false;
  }
};

transporter.verify((error, success) => {
  if (error) console.error("SMTP connection error:", error);
  else console.log("SMTP server is ready to send messages");
});

app.post('/send-email', async (req, res) => {
  const { to, subject, message } = req.body;

  if (!to || !subject || !message) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  try {
    const info = await transporter.sendMail({
      from: '"Ximpul Shop" <ximpulshop@gmail.com>',
      to,
      subject,
      text: message,
    });

    console.log('Email sent:', info.messageId);
    res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Test endpoint to send email to hello@sohub.com.bd
app.post('/test-sohub-email', async (req, res) => {
  try {
    console.log('Testing email to hello@sohub.com.bd');
    const info = await transporter.sendMail({
      from: '"Ximpul Shop" <ximpulshop@gmail.com>',
      to: 'hello@sohub.com.bd',
      subject: 'Test Email - Ximpul System',
      text: 'This is a test email to verify hello@sohub.com.bd is receiving emails from the Ximpul system.',
    });

    console.log('Test email sent to hello@sohub.com.bd:', info.messageId);
    res.json({ success: true, messageId: info.messageId, message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Error sending test email to hello@sohub.com.bd:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/send-order-emails', async (req, res) => {
  const order = req.body;
  if (!order || !order.order_id) {
    return res
      .status(400)
      .json({ success: false, error: 'Invalid order data' });
  }

  console.log('Processing order emails for order:', order.order_id);
  console.log('Full order data received:', JSON.stringify(order, null, 2));
  console.log('Customer address:', order.customer_address);
  console.log('Engraving text:', order.engraving_text);
  const results = [];
  let customerEmailSent = false;
  let adminEmailSent = false;

  try {
    // Send customer email if provided and not the admin email
    if (order.customer_email && 
        order.customer_email.trim() !== '' && 
        order.customer_email.toLowerCase() !== 'ximpulshop@gmail.com' &&
        !order.customer_email.includes('noemail+')) {
      
      console.log(`Sending customer email to ${order.customer_email}`);
      const paymentMethod = order.payment_method === 'cod' ? 'Cash on Delivery' : (order.payment_method === 'online' ? 'Online Payment' : order.payment_method || 'Not specified');
      
      const customerInfo = await transporter.sendMail({
        from: '"Ximpul Shop" <ximpulshop@gmail.com>',
        to: order.customer_email,
        subject: `Order Confirmation - ${order.order_id} | Ximpul Flow`,
        html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation - Ximpul Flow</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #1f2937 0%, #111827 100%); padding: 40px 30px; text-align: center;">
              <h1 style="color: #ffffff; font-size: 28px; font-weight: 300; margin: 0 0 10px 0; letter-spacing: 1px;">XIMPUL FLOW</h1>
              <p style="color: #d1d5db; font-size: 16px; margin: 0;">Order Confirmation</p>
            </div>
            
            <!-- Order Success -->
            <div style="padding: 40px 30px; text-align: center; border-bottom: 1px solid #e5e7eb;">
              <div style="width: 60px; height: 60px; background-color: #10b981; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="color: white; font-size: 24px;">✓</span>
              </div>
              <h2 style="color: #1f2937; font-size: 24px; font-weight: 400; margin: 0 0 10px 0;">Thank You, ${order.customer_name}!</h2>
              <p style="color: #6b7280; font-size: 16px; margin: 0;">Your order has been confirmed and is being processed.</p>
            </div>
            
            <!-- Order Details -->
            <div style="padding: 30px;">
              <div style="background-color: #f9fafb; border-radius: 12px; padding: 25px; margin-bottom: 30px;">
                <h3 style="color: #1f2937; font-size: 18px; font-weight: 600; margin: 0 0 20px 0; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Order Summary</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr><td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Order ID:</td><td style="padding: 8px 0; color: #1f2937; font-weight: 700; font-family: monospace;">#${order.order_id}</td></tr>
                  <tr><td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Product:</td><td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${order.selected_edition} Edition</td></tr>
                  <tr><td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Color:</td><td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${order.selected_color}</td></tr>
                  <tr><td style="padding: 8px 0; color: #6b7280; font-weight: 500;">Payment:</td><td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${paymentMethod}</td></tr>
                  <tr style="border-top: 1px solid #e5e7eb;"><td style="padding: 12px 0 8px 0; color: #1f2937; font-weight: 700; font-size: 18px;">Total:</td><td style="padding: 12px 0 8px 0; color: #1f2937; font-weight: 700; font-size: 18px;">${order.total_amount} BDT</td></tr>
                </table>
              </div>
              
              <!-- Track Order Section -->
              <div style="background: linear-gradient(135deg, #1f2937 0%, #374151 100%); border-radius: 12px; padding: 25px; text-align: center; margin-bottom: 30px;">
                <h3 style="color: #ffffff; font-size: 18px; font-weight: 600; margin: 0 0 15px 0;">📦 Track Your Order</h3>
                <p style="color: #d1d5db; margin: 0 0 20px 0;">Monitor your order status in real-time</p>
                <a href="https://ximpul.com/track-order?orderId=${order.order_id}" style="display: inline-block; background-color: #ffffff; color: #1f2937; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; transition: all 0.3s ease;">Track Order #${order.order_id}</a>
                <p style="color: #9ca3af; font-size: 14px; margin: 15px 0 0 0;">Or visit ximpul.com/track-order</p>
              </div>
              
              <!-- What's Next -->
              <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin-bottom: 30px;">
                <h4 style="color: #065f46; font-size: 16px; font-weight: 600; margin: 0 0 10px 0;">What happens next?</h4>
                <p style="color: #047857; margin: 0; line-height: 1.6;">
                  ${order.payment_method === 'cod' ? 'We\'ll prepare your order for delivery. Please keep the exact amount ready for cash on delivery.' : 'Your payment has been processed successfully. We\'ll prepare your order for delivery.'}
                </p>
              </div>
              
              <!-- Message -->
              <div style="text-align: center; padding: 20px 0;">
                <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 15px 0;">
                  Thank you for choosing Ximpul Flow — a product built with care, purpose, and the belief that water should be free.
                </p>
                <p style="color: #1f2937; font-weight: 600; font-size: 18px; margin: 0;">💧 Your Water. Your Freedom.</p>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 10px 0;">Need help? Contact us:</p>
              <p style="color: #1f2937; font-weight: 600; margin: 0;">📧 ximpulshop@gmail.com | 📞 01881408611</p>
              <p style="color: #9ca3af; font-size: 12px; margin: 15px 0 0 0;">© 2024 Ximpul. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
        `,
      });
      
      results.push({ type: 'customer', messageId: customerInfo.messageId });
      customerEmailSent = true;
      console.log('Customer email sent:', customerInfo.messageId);
    }

    // Send admin notification emails to both addresses
    console.log('Sending admin notification emails');
    const paymentStatus = order.payment_method === 'cod' ? 'Cash on Delivery' : (order.payment_method === 'online' ? 'Online Payment' : order.payment_method || 'Not specified');
    
    const adminEmailContent = `<!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Order Alert - Ximpul Admin</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9;">
        <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); padding: 30px; text-align: center;">
            <div style="background-color: rgba(255,255,255,0.2); width: 60px; height: 60px; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center;">
              <span style="color: white; font-size: 24px;">📦</span>
            </div>
            <h1 style="color: #ffffff; font-size: 24px; font-weight: 600; margin: 0 0 5px 0;">New Order Alert</h1>
            <p style="color: #fecaca; font-size: 14px; margin: 0;">Immediate attention required</p>
          </div>
          
          <!-- Order Info -->
          <div style="padding: 30px;">
            <div style="background: linear-gradient(135deg, #1f2937 0%, #374151 100%); border-radius: 12px; padding: 20px; margin-bottom: 25px; text-align: center;">
              <h2 style="color: #ffffff; font-size: 20px; font-weight: 600; margin: 0 0 10px 0;">Order #${order.order_id}</h2>
              <p style="color: #d1d5db; font-size: 14px; margin: 0;">Total: <span style="font-size: 18px; font-weight: 700; color: #10b981;">${order.total_amount || 'Not specified'} BDT</span></p>
            </div>
            
            <!-- Customer Details -->
            <div style="background-color: #f8fafc; border-radius: 12px; padding: 25px; margin-bottom: 25px;">
              <h3 style="color: #1f2937; font-size: 16px; font-weight: 600; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">Customer Information</h3>
              <div style="display: grid; gap: 12px;">
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                  <span style="color: #64748b; font-weight: 500;">Name:</span>
                  <span style="color: #1f2937; font-weight: 600;">${order.customer_name}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                  <span style="color: #64748b; font-weight: 500;">Phone:</span>
                  <span style="color: #1f2937; font-weight: 600;">${order.customer_phone || 'Not provided'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                  <span style="color: #64748b; font-weight: 500;">Email:</span>
                  <span style="color: #1f2937; font-weight: 600;">${order.customer_email || 'Not provided'}</span>
                </div>
                <div style="padding: 8px 0;">
                  <span style="color: #64748b; font-weight: 500; display: block; margin-bottom: 5px;">Address:</span>
                  <span style="color: #1f2937; font-weight: 600; background-color: #ffffff; padding: 10px; border-radius: 6px; display: block;">${order.customer_address || 'Not provided'}</span>
                </div>
              </div>
            </div>
            
            <!-- Product Details -->
            <div style="background-color: #f0f9ff; border-radius: 12px; padding: 25px; margin-bottom: 25px;">
              <h3 style="color: #1f2937; font-size: 16px; font-weight: 600; margin: 0 0 15px 0; border-bottom: 2px solid #bfdbfe; padding-bottom: 8px;">Product Details</h3>
              <div style="display: grid; gap: 12px;">
                <div style="display: flex; justify-content: space-between; padding: 8px 0;">
                  <span style="color: #1e40af; font-weight: 500;">Edition:</span>
                  <span style="color: #1f2937; font-weight: 600;">${order.selected_edition || 'Not specified'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 8px 0;">
                  <span style="color: #1e40af; font-weight: 500;">Color:</span>
                  <span style="color: #1f2937; font-weight: 600;">${order.selected_color || 'Not specified'}</span>
                </div>
                ${order.engraving_text ? `<div style="padding: 8px 0;"><span style="color: #1e40af; font-weight: 500; display: block; margin-bottom: 5px;">Engraving:</span><span style="color: #1f2937; font-weight: 600; background-color: #ffffff; padding: 10px; border-radius: 6px; display: block; font-style: italic;">&quot;${order.engraving_text}&quot;</span></div>` : ''}
                <div style="display: flex; justify-content: space-between; padding: 8px 0;">
                  <span style="color: #1e40af; font-weight: 500;">Payment Method:</span>
                  <span style="color: #1f2937; font-weight: 600;">${paymentStatus}</span>
                </div>
              </div>
            </div>
            
            <!-- Action Required -->
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); border-radius: 12px; padding: 20px; text-align: center;">
              <h4 style="color: #ffffff; font-size: 16px; font-weight: 600; margin: 0 0 10px 0;">⚡ Action Required</h4>
              <p style="color: #fef3c7; margin: 0 0 15px 0; font-size: 14px;">Please process this order in the admin dashboard</p>
              <a href="https://ximpul.com/admin/orders" style="display: inline-block; background-color: #ffffff; color: #d97706; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: 600;">View in Dashboard</a>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background-color: #1f2937; padding: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">Ximpul Admin Panel | Order Management System</p>
            <p style="color: #6b7280; font-size: 11px; margin: 5px 0 0 0;">This is an automated notification</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    // Send admin emails to both addresses using Gmail SMTP
    const adminEmails = ['hello@sohub.com.bd', 'ximpulshop@gmail.com'];
    
    for (const adminEmail of adminEmails) {
      try {
        console.log(`Sending admin email to: ${adminEmail}`);
        
        const mailOptions = {
          from: adminEmail === 'hello@sohub.com.bd' ? 'ximpulshop@gmail.com' : '"Ximpul Shop" <ximpulshop@gmail.com>',
          to: adminEmail,
          subject: adminEmail === 'hello@sohub.com.bd' ? `Order ${order.order_id}` : `🔔 New Ximpul Order - ${order.order_id}`,
          html: adminEmailContent,
          replyTo: 'ximpulshop@gmail.com',
          headers: adminEmail === 'hello@sohub.com.bd' ? {
            'Message-ID': `<${Date.now()}.${order.order_id}@gmail.com>`,
            'X-Mailer': 'Nodemailer',
            'MIME-Version': '1.0'
          } : {}
        }
        
        const adminInfo = await transporter.sendMail(mailOptions);
        
        results.push({ type: 'admin', to: adminEmail, messageId: adminInfo.messageId });
        console.log(`✅ Admin email sent to ${adminEmail}:`, adminInfo.messageId);
        console.log(`Email accepted by server for ${adminEmail}:`, adminInfo.accepted);
        console.log(`Email rejected by server for ${adminEmail}:`, adminInfo.rejected);
        
        // Small delay between emails
        await new Promise(resolve => setTimeout(resolve, 2000));
        
      } catch (emailError) {
        console.error(`❌ Failed to send admin email to ${adminEmail}:`, emailError.message);
        console.error(`Full error for ${adminEmail}:`, emailError);
        results.push({ type: 'admin', to: adminEmail, error: emailError.message });
      }
    }
    
    adminEmailSent = true;

    // Return success response
    console.log('All emails sent successfully');
    res.json({ 
      success: true, 
      results,
      customerEmailSent,
      adminEmailSent
    });
  } catch (error) {
    console.error('Error sending order emails:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      results,
      customerEmailSent,
      adminEmailSent
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Email server running on port ${PORT}`);
});


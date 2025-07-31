import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { SMTPClient } from "https://deno.land/x/denomailer/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Create SMTP client
const createSmtpClient = () => {
  return new SMTPClient({
    connection: {
      hostname: "smtp.gmail.com",
      port: 587,
      tls: false,
      auth: {
        username: "ximpulshop@gmail.com",
        password: "grnj yivy gcmd dknp",
      },
    },
  });
};

interface OrderEmailRequest {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  selectedEdition: string;
  selectedColor: string;
  totalAmount: number;
  paymentMethod: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const orderData: OrderEmailRequest = await req.json();
    console.log('Received order email request for:', orderData.orderId);

    // Validate required fields
    if (!orderData.customerEmail || !orderData.orderId) {
      console.log('Missing required fields:', { email: orderData.customerEmail, orderId: orderData.orderId });
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Missing required fields' 
      }), {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      });
    }

    // Email content for customer
    const customerEmailContent = `
      <h2>Thank you for your order!</h2>
      <p>Dear ${orderData.customerName},</p>
      
      <p>Thank you for choosing Ximpul Flow — a product built with care, purpose, and the belief that water should be free.</p>
      
      <p>By carrying your own bottle, you're not just staying hydrated —<br>
      You're joining a movement to end plastic waste.<br>
      You're making a bold choice for freedom, simplicity, and sustainability.<br>
      You're choosing #TruePrice — honest quality, no brand premium.</p>
      
      <p>We are honored to have you with us on this journey.</p>
      
      <p>Stay hydrated. Stay inspired. Stay original.<br>
      — Team Ximpul</p>
      
      <p><strong>💧 Your Water. Your Freedom.</strong></p>
      
      <hr>
      
      <h3>Order Details:</h3>
      <ul>
        <li><strong>Order ID:</strong> ${orderData.orderId}</li>
        <li><strong>Edition:</strong> ${orderData.selectedEdition}</li>
        <li><strong>Color:</strong> ${orderData.selectedColor}</li>
        <li><strong>Total Amount:</strong> ${orderData.totalAmount} BDT</li>
        <li><strong>Payment Method:</strong> ${orderData.paymentMethod}</li>
      </ul>
      
      <div style="background-color: #f0f9ff; border: 2px solid #0ea5e9; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
        <h3 style="color: #0369a1; margin-bottom: 10px;">📦 Track Your Order</h3>
        <p style="margin-bottom: 15px;"><strong>You can track your order status anytime using your Order ID:</strong></p>
        <a href="https://ximpul.com/track-order" style="display: inline-block; background-color: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-bottom: 10px;">Track Order: ${orderData.orderId}</a>
        <p style="font-size: 14px; color: #64748b;">Or visit: <strong>https://ximpul.com/track-order</strong> and enter your Order ID</p>
      </div>
    `;

    // Admin notification content
    const adminEmailContent = `
      <h2>New Order Received</h2>
      
      <h3>Customer Details:</h3>
      <ul>
        <li><strong>Name:</strong> ${orderData.customerName}</li>
        <li><strong>Email:</strong> ${orderData.customerEmail}</li>
        <li><strong>Phone:</strong> ${orderData.customerPhone}</li>
      </ul>
      
      <h3>Order Details:</h3>
      <ul>
        <li><strong>Order ID:</strong> ${orderData.orderId}</li>
        <li><strong>Edition:</strong> ${orderData.selectedEdition}</li>
        <li><strong>Color:</strong> ${orderData.selectedColor}</li>
        <li><strong>Total Amount:</strong> ${orderData.totalAmount} BDT</li>
        <li><strong>Payment Method:</strong> ${orderData.paymentMethod}</li>
        <li><strong>Order Time:</strong> ${new Date().toISOString()}</li>
      </ul>
    `;

    console.log('Sending emails...');
    
    try {
      // Initialize SMTP client
      const client = createSmtpClient();
      
      // Send emails
      const emailPromises = [];
      
      // Send customer email if they provided an email
      if (orderData.customerEmail) {
        emailPromises.push(
          client.send({
            from: 'Ximpul Shop <ximpulshop@gmail.com>',
            to: orderData.customerEmail,
            subject: 'Thank You for Your Ximpul Flow Order',
            content: 'text/html',
            html: customerEmailContent,
          })
        );
      }
      
      // Send admin email
      emailPromises.push(
        client.send({
          from: 'Ximpul Shop <ximpulshop@gmail.com>',
          to: 'ximpulshop@gmail.com',
          subject: `New Order: ${orderData.orderId}`,
          content: 'text/html',
          html: adminEmailContent,
        })
      );
      
      // Wait for all emails to be sent
      await Promise.all(emailPromises);
      
      // Close the connection
      await client.close();
      
      console.log('Emails sent successfully for order:', orderData.orderId);
    } catch (emailError) {
      console.error('Error sending emails:', emailError);
      // Continue execution even if email sending fails
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: 'Email notification processed' 
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-order-email function:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);

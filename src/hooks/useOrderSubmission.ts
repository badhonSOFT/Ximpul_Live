import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

import { triggerOrderNotification } from '@/utils/order-notification';
import { sendOrderEmails } from '@/utils/emailjs-service';

interface OrderData {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  selectedEdition: string;
  selectedColor: string;
  selectedAccessories: string[];
  engravingText: string;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  privacyPreference: boolean;
}

export const useOrderSubmission = () => {

  return useMutation({
    mutationFn: async (orderData: OrderData) => {
      console.log('🚀 STEP 1: Starting order submission:', orderData);
      console.log('🎨 Engraving text being saved:', orderData.engravingText);
      
      console.log('💾 STEP 2: Creating order in database...');
      
      // First, create the order in database
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_name: orderData.customerName,
          customer_phone: orderData.customerPhone,
          customer_email: orderData.customerEmail || null,
          customer_address: orderData.customerAddress,
          selected_edition: orderData.selectedEdition,
          selected_color: orderData.selectedColor,
          selected_accessories: orderData.selectedAccessories,
          engraving_text: orderData.engravingText?.trim() || null,
          payment_method: orderData.paymentMethod,
          subtotal: orderData.subtotal,
          delivery_fee: orderData.deliveryFee,
          total_amount: orderData.totalAmount,
          order_status: orderData.paymentMethod === 'online' ? 'pending_payment' : 'pending',
          privacy_preference: orderData.privacyPreference
        }])
        .select()
        .single();

      if (orderError) {
        console.error('❌ STEP 2 FAILED: Order creation error:', orderError);
        throw orderError;
      }

      console.log('✅ STEP 2 SUCCESS: Order created:', order.id);
      
      // Send emails only for COD orders (online payment emails sent after payment success)
      if (orderData.paymentMethod === 'cod') {
        console.log('📧 STEP 3: Sending email notification for COD order...');
        
        try {
          console.log('📧 Sending emails for COD order:', order.id);
          
          const emailResult = await sendOrderEmails({
            id: order.id,
            order_id: (order as any).order_id,
            customer_name: orderData.customerName,
            customer_email: orderData.customerEmail,
            customer_phone: orderData.customerPhone,
            customer_address: orderData.customerAddress,
            selected_edition: orderData.selectedEdition,
            selected_color: orderData.selectedColor,
            engraving_text: orderData.engravingText,
            total_amount: orderData.totalAmount,
            payment_method: orderData.paymentMethod
          });
          
          if (emailResult.success) {
            console.log('✅ STEP 3 SUCCESS: COD emails sent successfully');
          } else {
            console.error('⚠️ STEP 3 WARNING: COD email sending failed:', emailResult);
          }
        } catch (emailError: any) {
          console.error('⚠️ STEP 3 WARNING: COD email sending failed:', emailError);
          // Don't fail the order if email fails
        }
      } else {
        console.log('📧 STEP 3: Skipping email for online payment (will send after payment success)');
      }

      // If payment method is online, initialize SSLCommerz payment
      if (orderData.paymentMethod === 'online') {
		  console.log('💳 STEP 4: Initializing online payment for order:', order.id);
		  
		  const response = await fetch('https://ximpul.com/payment/create-payment', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
			  customerName: orderData.customerName,
			  customerPhone: orderData.customerPhone,
			  customerEmail: orderData.customerEmail || `noemail+${order.id}@ximpul.com`,
			  customerAddress: orderData.customerAddress,
			  totalAmount: orderData.totalAmount,
			  orderId: order.id
			})
		  });
		  
		  const paymentData: any = await response.json();
		  
		  if (paymentData.success) {
			window.location.href = paymentData.gatewayPageURL;
		  } else {
			throw new Error('Payment initialization failed');
		  }
		  
		  return order;
		}



      return order;
    },
    onSuccess: (data, orderData) => {
      // Only show success message for COD orders
      // Online payment success will be handled by the payment gateway redirect
      if (orderData.paymentMethod === 'cod') {
        // Show customer-appropriate message
        toast.success(`Order placed successfully! Order ID: ${(data as any).order_id}`);
        console.log('Order success toast shown');
        
        // Add admin notification only (emails are already sent in mutationFn)
        try {
          // Add admin notification with order details
          triggerOrderNotification({
            id: data.id,
            customer_name: orderData.customerName,
            customer_email: orderData.customerEmail,
            customer_phone: orderData.customerPhone,
            selected_edition: orderData.selectedEdition,
            selected_color: orderData.selectedColor,
            total_amount: orderData.totalAmount
          });
        } catch (error: any) {
          console.error('Error in order success handler:', error);
        }
        
        // Store data in sessionStorage for POST handling
        sessionStorage.setItem('thankYouPostData', JSON.stringify({
          orderId: data.id,
          paymentMethod: orderData.paymentMethod,
          totalAmount: orderData.totalAmount.toString()
        }));
        
        // Create a form and submit it as POST to thank-you page
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = '/thank-you';
        
        const orderIdInput = document.createElement('input');
        orderIdInput.type = 'hidden';
        orderIdInput.name = 'orderId';
        orderIdInput.value = data.id;
        form.appendChild(orderIdInput);
        
        const paymentMethodInput = document.createElement('input');
        paymentMethodInput.type = 'hidden';
        paymentMethodInput.name = 'paymentMethod';
        paymentMethodInput.value = orderData.paymentMethod;
        form.appendChild(paymentMethodInput);
        
        const totalAmountInput = document.createElement('input');
        totalAmountInput.type = 'hidden';
        totalAmountInput.name = 'totalAmount';
        totalAmountInput.value = orderData.totalAmount.toString();
        form.appendChild(totalAmountInput);
        
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
      }
    },
    onError: (error: any) => {
      console.error('❌ ORDER SUBMISSION FAILED:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        cause: error.cause
      });
      toast.error(`Failed to place order: ${error.message}`);
    },
  });
};
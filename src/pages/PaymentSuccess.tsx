import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseAdmin } from '@/integrations/supabase/admin-client';
import { sendOrderEmails } from '@/utils/emailjs-service';

export const PaymentSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const orderId = urlParams.get('tran_id'); // SSLCommerz sends tran_id
      
      if (!orderId) {
        navigate('/');
        return;
      }

      try {
        // 1. Update order status in database
        const { data: order, error } = await supabaseAdmin
          .from('orders')
          .update({ 
            payment_status: 'completed',
            order_status: 'confirmed'
          })
          .eq('id', orderId)
          .select()
          .single();

        if (error) throw error;

        // 2. Send confirmation emails after successful payment
        await sendOrderEmails({
          id: order.id,
          order_id: order.order_id,
          customer_name: order.customer_name,
          customer_email: order.customer_email,
          customer_phone: order.customer_phone,
          customer_address: order.customer_address,
          selected_edition: order.selected_edition,
          selected_color: order.selected_color,
          engraving_text: order.engraving_text,
          total_amount: order.total_amount,
          payment_method: order.payment_method
        });

        // 3. Redirect to thank you page
        const searchParams = new URLSearchParams({
          orderId: order.id,
          paymentMethod: 'online',
          totalAmount: order.total_amount.toString()
        });
        
        navigate(`/thank-you?${searchParams.toString()}`);
      } catch (error) {
        console.error('Payment success handling failed:', error);
        navigate('/payment-failed');
      }
    };

    handlePaymentSuccess();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Processing Payment...</h2>
        <p>Please wait while we confirm your payment.</p>
      </div>
    </div>
  );
};

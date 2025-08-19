import express from 'express';
import SSLCommerzPayment from 'sslcommerz-lts';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const store_id = 'sohubshop0live';
const store_passwd = '65FAB9002A98896874';
const is_live = true;



app.post('/create-payment', async (req, res) => {
  const { customerName, customerPhone, customerEmail, customerAddress, totalAmount, orderId } = req.body;

  const data = {
    total_amount: totalAmount,
    currency: 'BDT',
    tran_id: orderId,
    success_url: `https://ximpul.com/payment-success?tran_id=${orderId}&amount=${totalAmount}`,
    fail_url: `https://ximpul.com/payment-failed`,
    cancel_url: `https://ximpul.com/`,
    ipn_url: `https://ximpul.com/api/ipn`,
    shipping_method: 'Courier',
    product_name: 'Ximpul Flow Water Bottle',
    product_category: 'Physical',
    product_profile: 'physical-goods',
    cus_name: customerName,
    cus_email: customerEmail,
    cus_add1: customerAddress,
    cus_phone: customerPhone,
    cus_city: 'Dhaka',
    cus_country: 'Bangladesh',
    ship_name: customerName,
    ship_add1: customerAddress,
    ship_city: 'Dhaka',
    ship_country: 'Bangladesh',
  };

  const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);
  
  try {
    const apiResponse = await sslcz.init(data);
    res.json({ success: true, gatewayPageURL: apiResponse.GatewayPageURL });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/update-order-status', async (req, res) => {
  try {
    const { orderId, newStatus, adminId, notes } = req.body;

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError) throw orderError;

    const shouldDeductStock = (newStatus === 'shipped' || newStatus === 'delivered') && 
                             orderData.payment_method === 'cod' && 
                             !['shipped', 'delivered'].includes(orderData.order_status) &&
                             orderData.payment_status !== 'completed';

    if (shouldDeductStock) {
      const { data: editionData } = await supabase
        .from('products')
        .select('*')
        .eq('edition', orderData.selected_edition)
        .single();

      if (editionData) {
        const stockField = orderData.selected_color === 'obsidian' ? 'stock_black' : 'stock_grey';
        const currentStock = editionData[stockField] || 0;

        if (currentStock > 0) {
          await supabase
            .from('products')
            .update({ [stockField]: currentStock - 1 })
            .eq('edition', orderData.selected_edition);

          await supabase
            .from('stock_logs')
            .insert({
              item_id: editionData.id,
              item_type: 'product',
              item_name: orderData.selected_edition,
              color: orderData.selected_color,
              change_amount: -1,
              reason: `Order ${newStatus} - Order ID: ${orderData.order_id}`,
              previous_stock: currentStock,
              new_stock: currentStock - 1
            });
        }
      }
    }

    const updateData = {
      order_status: newStatus,
      admin_notes: notes || null,
      ...(shouldDeductStock && { payment_status: 'completed' })
    };

    const { error: updateError } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId);

    if (updateError) throw updateError;

    res.json({ success: true, stockDeducted: shouldDeductStock });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(3002, () => {
  console.log('SSLCommerz server running on port 3002');
});


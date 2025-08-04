
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { supabaseAdmin } from '@/integrations/supabase/admin-client';
import { toast } from 'sonner';
import { useNotifications } from '@/contexts/NotificationContext';

export interface Order {
  id: string;
  order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_address: string;
  selected_edition: string;
  selected_color: string;
  selected_accessories: string[];
  engraving_text: string | null;
  payment_method: string;
  payment_status: string;
  payment_transaction_id: string | null;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  order_status: string;
  admin_notes: string | null;
  tracking_number: string | null;
  estimated_delivery: string | null;
  processed_by: string | null;
  processed_at: string | null;
  privacy_preference: boolean;
  created_at: string;
  updated_at: string;
}

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Use optional chaining to handle the case when notifications are not available
  const { addNotification = () => {} } = useNotifications() || {};

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching orders from database...');
      
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        throw error;
      }
      
      console.log('Orders fetched successfully:', data?.length || 0, 'orders');
      
      const transformedOrders: Order[] = (data || []).map(order => ({
        ...order,
        selected_accessories: Array.isArray(order.selected_accessories) 
          ? order.selected_accessories as string[]
          : [],
        payment_status: order.payment_status || 'pending',
        customer_email: order.customer_email || null
      }));
      
      setOrders(transformedOrders);
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError(err.message);
      toast.error('Failed to fetch orders');
    } finally {
      setIsLoading(false);
    }
  };

  const getOrderById = async (orderId: string): Promise<Order | null> => {
    try {
      console.log('Fetching order with ID:', orderId);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (error) {
        console.error('Error fetching order:', error);
        return null;
      }

      console.log('Raw order data:', data);
      const transformedOrder = {
        ...data,
        selected_accessories: Array.isArray(data.selected_accessories) 
          ? data.selected_accessories as string[]
          : [],
        payment_status: data.payment_status || 'pending',
        customer_email: data.customer_email || null
      };
      console.log('Transformed order:', transformedOrder);
      return transformedOrder;
    } catch (err: any) {
      console.error('Error fetching order:', err);
      return null;
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string, adminId: string, notes?: string) => {
    try {
      console.log('Updating order status:', { orderId, newStatus, adminId, notes });
      
      // Get current order data first
      const { data: orderData, error: orderError } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (orderError) {
        console.error('Error fetching order:', orderError);
        throw orderError;
      }

      // Check if we need to deduct stock (only once per order when first changing to shipped or delivered)
      const shouldDeductStock = (newStatus === 'shipped' || newStatus === 'delivered') && 
                               orderData.payment_method === 'cod' && 
                               !['shipped', 'delivered'].includes(orderData.order_status) &&
                               orderData.payment_status !== 'completed';

      if (shouldDeductStock) {
        // Deduct product stock
        const { data: editionData, error: editionError } = await supabaseAdmin
          .from('products')
          .select('*')
          .eq('edition', orderData.selected_edition)
          .single();

        if (!editionError && editionData) {
          const stockField = orderData.selected_color === 'obsidian' ? 'stock_black' : 'stock_grey';
          const currentStock = editionData[stockField] || 0;
          
          if (currentStock > 0) {
            await supabaseAdmin
              .from('products')
              .update({ [stockField]: currentStock - 1 })
              .eq('edition', orderData.selected_edition);
            
            // Log product stock change
            await supabaseAdmin
              .from('stock_logs')
              .insert({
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

        // Deduct accessory stock
        if (orderData.selected_accessories && orderData.selected_accessories.length > 0) {
          for (const accessoryName of orderData.selected_accessories) {
            const { data: accessoryData, error: accessoryError } = await supabaseAdmin
              .from('accessories')
              .select('*')
              .eq('name', accessoryName)
              .single();

            if (!accessoryError && accessoryData) {
              let stockField = 'stock_default';
              if (accessoryName.toLowerCase() === 'straw cap') {
                stockField = orderData.selected_color === 'obsidian' ? 'stock_black' : 'stock_grey';
              }
              
              const currentStock = accessoryData[stockField] || 0;
              if (currentStock > 0) {
                await supabaseAdmin
                  .from('accessories')
                  .update({ [stockField]: currentStock - 1 })
                  .eq('name', accessoryName);
                
                // Log accessory stock change
                await supabaseAdmin
                  .from('stock_logs')
                  .insert({
                    item_type: 'accessory',
                    item_name: accessoryName,
                    color: accessoryName.toLowerCase() === 'straw cap' ? orderData.selected_color : 'default',
                    change_amount: -1,
                    reason: `Order ${newStatus} - Order ID: ${orderData.order_id}`,
                    previous_stock: currentStock,
                    new_stock: currentStock - 1
                  });
              }
            }
          }
        }
      }
      
      const updateData: any = {
        order_status: newStatus,
        admin_notes: notes || null
      };
      
      // Mark payment as completed when stock is deducted to prevent double deduction
      if (shouldDeductStock) {
        updateData.payment_status = 'completed';
      }
      
      const { data, error } = await supabaseAdmin
        .from('orders')
        .update(updateData)
        .eq('id', orderId)
        .select();

      if (error) {
        console.error('Error updating order:', error);
        throw error;
      }

      console.log('Order updated successfully:', data);
      
      // Update local state immediately
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { 
                ...order, 
                order_status: newStatus, 
                admin_notes: notes || null,
                ...(shouldDeductStock && { payment_status: 'completed' })
              }
            : order
        )
      );
      
      const stockMessage = shouldDeductStock ? ' and stock deducted' : '';
      toast.success(`Order status updated successfully${stockMessage}`);
      
    } catch (err: any) {
      console.error('Error updating order:', err);
      toast.error(`Failed to update order status: ${err.message}`);
    }
  };

  const updatePaymentStatus = async (orderId: string, newPaymentStatus: string, adminId: string, notes?: string) => {
    try {
      console.log('Updating payment status:', { orderId, newPaymentStatus, adminId, notes });
      
      const { data, error } = await supabaseAdmin
        .from('orders')
        .update({
          payment_status: newPaymentStatus,
          admin_notes: notes || null
        })
        .eq('id', orderId)
        .select();

      if (error) {
        console.error('Error updating payment status:', error);
        throw error;
      }

      console.log('Payment status updated successfully:', data);
      
      // Update local state immediately
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { ...order, payment_status: newPaymentStatus, admin_notes: notes || null }
            : order
        )
      );
      
      toast.success('Payment status updated successfully');
      
    } catch (err: any) {
      console.error('Error updating payment status:', err);
      toast.error(`Failed to update payment status: ${err.message}`);
    }
  };

  const updateTrackingInfo = async (orderId: string, trackingNumber: string, estimatedDelivery: string) => {
    try {
      console.log('Updating tracking info:', { orderId, trackingNumber, estimatedDelivery });
      
      const { error } = await supabase
        .from('orders')
        .update({
          tracking_number: trackingNumber,
          estimated_delivery: estimatedDelivery
        })
        .eq('id', orderId);

      if (error) {
        console.error('Error updating tracking:', error);
        throw error;
      }
      
      // Update local state immediately
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { ...order, tracking_number: trackingNumber, estimated_delivery: estimatedDelivery }
            : order
        )
      );
      
      toast.success('Tracking information updated');
      
      
      setTimeout(() => {
        fetchOrders();
      }, 100);
      
    } catch (err: any) {
      console.error('Error updating tracking:', err);
      toast.error(`Failed to update tracking information: ${err.message}`);
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      console.log('Deleting order:', orderId);
      
      const { error } = await supabaseAdmin
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (error) {
        console.error('Error deleting order:', error);
        throw error;
      }

      console.log('Order deleted successfully');
      
      // Update local state immediately
      setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
      
      toast.success('Order deleted successfully');
      
    } catch (err: any) {
      console.error('Error deleting order:', err);
      toast.error(`Failed to delete order: ${err.message}`);
    }
  };

  useEffect(() => {
    fetchOrders();
    // WebSocket subscription disabled to prevent connection errors
  }, []);


  return {
    orders,
    isLoading,
    error,
    fetchOrders,
    getOrderById,
    updateOrderStatus,
    updatePaymentStatus,
    updateTrackingInfo,
    deleteOrder
  };
};

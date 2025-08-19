// Verification script for online payment stock logs
// Run this in browser console after making an online payment

const verifyOnlineStockLogs = async () => {
  try {
    console.log('=== CHECKING ONLINE PAYMENT STOCK LOGS ===');
    
    // 1. Check all stock logs
    const { data: allLogs, error: allError } = await supabaseAdmin
      .from('stock_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (allError) {
      console.error('Error fetching all logs:', allError);
      return;
    }
    
    console.log('Total recent logs:', allLogs?.length || 0);
    console.table(allLogs);
    
    // 2. Check specifically for online payment logs
    const { data: onlineLogs, error: onlineError } = await supabaseAdmin
      .from('stock_logs')
      .select('*')
      .ilike('reason', '%Online payment completed%')
      .order('created_at', { ascending: false });
    
    if (onlineError) {
      console.error('Error fetching online logs:', onlineError);
      return;
    }
    
    console.log('=== ONLINE PAYMENT LOGS ===');
    console.log('Online payment logs found:', onlineLogs?.length || 0);
    
    if (onlineLogs && onlineLogs.length > 0) {
      console.table(onlineLogs);
      console.log('✅ Online payment stock logging is working!');
    } else {
      console.log('❌ No online payment stock logs found');
      
      // Check if there are any recent orders
      const { data: recentOrders } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('payment_method', 'online')
        .eq('payment_status', 'completed')
        .order('created_at', { ascending: false })
        .limit(5);
      
      console.log('Recent completed online orders:', recentOrders?.length || 0);
      if (recentOrders && recentOrders.length > 0) {
        console.table(recentOrders.map(o => ({
          order_id: o.order_id,
          edition: o.selected_edition,
          color: o.selected_color,
          payment_status: o.payment_status,
          order_status: o.order_status,
          created_at: o.created_at
        })));
      }
    }
    
    // 3. Check stock_logs table structure
    console.log('=== CHECKING TABLE STRUCTURE ===');
    const { data: tableInfo, error: tableError } = await supabaseAdmin
      .from('stock_logs')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('Table structure error:', tableError);
    } else if (tableInfo && tableInfo.length > 0) {
      console.log('Table columns:', Object.keys(tableInfo[0]));
    }
    
  } catch (error) {
    console.error('Verification failed:', error);
  }
};

// Run verification
verifyOnlineStockLogs();
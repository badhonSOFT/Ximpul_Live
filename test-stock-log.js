// Test script to verify stock logging works
// Run this in browser console to test stock_logs table

const testStockLog = async () => {
  try {
    // Test inserting a stock log entry
    const { data, error } = await supabaseAdmin
      .from('stock_logs')
      .insert({
        item_id: 'test-id',
        item_type: 'product',
        item_name: 'test-product',
        color: 'black',
        change_amount: -1,
        reason: 'Test stock log entry',
        previous_stock: 10,
        new_stock: 9
      });
    
    if (error) {
      console.error('Stock log test failed:', error);
    } else {
      console.log('Stock log test successful:', data);
    }
    
    // Check if the log was created
    const { data: logs, error: fetchError } = await supabaseAdmin
      .from('stock_logs')
      .select('*')
      .eq('reason', 'Test stock log entry');
    
    if (fetchError) {
      console.error('Failed to fetch test log:', fetchError);
    } else {
      console.log('Test log found:', logs);
    }
    
  } catch (err) {
    console.error('Test error:', err);
  }
};

// Run the test
testStockLog();
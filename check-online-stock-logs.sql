-- SQL queries to check online payment stock logs

-- 1. Check all recent stock logs
SELECT * FROM stock_logs 
ORDER BY created_at DESC 
LIMIT 10;

-- 2. Check specifically for online payment stock deductions
SELECT * FROM stock_logs 
WHERE reason LIKE '%Online payment completed%' 
ORDER BY created_at DESC;

-- 3. Check recent completed online orders
SELECT order_id, selected_edition, selected_color, payment_method, payment_status, order_status, created_at 
FROM orders 
WHERE payment_method = 'online' 
AND payment_status = 'completed' 
ORDER BY created_at DESC 
LIMIT 5;

-- 4. Check current product stock levels
SELECT edition, stock_black, stock_grey FROM products;

-- 5. Count total stock logs by reason type
SELECT 
  CASE 
    WHEN reason LIKE '%Online payment completed%' THEN 'Online Payment Deduction'
    WHEN reason LIKE '%Order cancelled%' THEN 'Order Cancellation Restore'
    WHEN reason LIKE '%COD order%' THEN 'COD Order Deduction'
    ELSE 'Other'
  END as log_type,
  COUNT(*) as count
FROM stock_logs 
GROUP BY log_type
ORDER BY count DESC;
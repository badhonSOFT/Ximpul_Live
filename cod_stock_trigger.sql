-- Create function to handle COD stock deduction
CREATE OR REPLACE FUNCTION handle_cod_stock_deduction()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if this is a COD order status change to shipped/delivered
  IF NEW.payment_method = 'cod' 
     AND NEW.order_status IN ('shipped', 'delivered')
     AND OLD.order_status NOT IN ('shipped', 'delivered')
     AND OLD.payment_status != 'completed' THEN
    
    -- Deduct product stock
    UPDATE products 
    SET stock_black = CASE 
      WHEN NEW.selected_color = 'obsidian' THEN stock_black - 1 
      ELSE stock_black 
    END,
    stock_grey = CASE 
      WHEN NEW.selected_color = 'graphite' THEN stock_grey - 1 
      ELSE stock_grey 
    END
    WHERE edition = NEW.selected_edition
    AND ((NEW.selected_color = 'obsidian' AND stock_black > 0) 
         OR (NEW.selected_color = 'graphite' AND stock_grey > 0));
    
    -- Mark payment as completed to prevent double deduction
    NEW.payment_status = 'completed';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS cod_stock_deduction_trigger ON orders;
CREATE TRIGGER cod_stock_deduction_trigger
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION handle_cod_stock_deduction();
-- Create function to handle stock restoration for cancelled orders
CREATE OR REPLACE FUNCTION handle_stock_restoration()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if order is being cancelled and stock should be restored
  IF NEW.order_status = 'cancelled' 
     AND OLD.order_status != 'cancelled'
     AND (
       -- Online orders that had payment completed (stock was deducted)
       (OLD.payment_method = 'online' AND OLD.payment_status = 'completed') OR
       -- COD orders that were shipped/delivered (stock was deducted)
       (OLD.payment_method = 'cod' AND OLD.order_status IN ('shipped', 'delivered'))
     ) THEN
    
    -- Restore product stock
    UPDATE products 
    SET stock_black = CASE 
      WHEN OLD.selected_color = 'obsidian' THEN stock_black + 1 
      ELSE stock_black 
    END,
    stock_grey = CASE 
      WHEN OLD.selected_color = 'graphite' THEN stock_grey + 1 
      ELSE stock_grey 
    END
    WHERE edition = OLD.selected_edition;
    
    -- Log product stock restoration
    INSERT INTO stock_logs (
      item_id,
      item_type,
      item_name,
      color,
      change_amount,
      reason,
      previous_stock,
      new_stock
    )
    SELECT 
      p.id,
      'product',
      OLD.selected_edition,
      OLD.selected_color,
      1,
      'Order cancelled - Order ID: ' || OLD.order_id,
      CASE WHEN OLD.selected_color = 'obsidian' THEN p.stock_black - 1 ELSE p.stock_grey - 1 END,
      CASE WHEN OLD.selected_color = 'obsidian' THEN p.stock_black ELSE p.stock_grey END
    FROM products p
    WHERE p.edition = OLD.selected_edition;
    
    -- Restore accessory stock if accessories were selected
    IF OLD.selected_accessories IS NOT NULL AND array_length(OLD.selected_accessories, 1) > 0 THEN
      -- Loop through each accessory
      FOR i IN 1..array_length(OLD.selected_accessories, 1) LOOP
        -- Update accessory stock
        UPDATE accessories
        SET stock_default = CASE 
          WHEN OLD.selected_accessories[i] != 'Straw Cap' THEN stock_default + 1
          ELSE stock_default
        END,
        stock_black = CASE 
          WHEN OLD.selected_accessories[i] = 'Straw Cap' AND OLD.selected_color = 'obsidian' THEN stock_black + 1
          ELSE stock_black
        END,
        stock_grey = CASE 
          WHEN OLD.selected_accessories[i] = 'Straw Cap' AND OLD.selected_color = 'graphite' THEN stock_grey + 1
          ELSE stock_grey
        END
        WHERE name = OLD.selected_accessories[i];
        
        -- Log accessory stock restoration
        INSERT INTO stock_logs (
          item_id,
          item_type,
          item_name,
          color,
          change_amount,
          reason,
          previous_stock,
          new_stock
        )
        SELECT 
          a.id,
          'accessory',
          OLD.selected_accessories[i],
          CASE WHEN OLD.selected_accessories[i] = 'Straw Cap' THEN OLD.selected_color ELSE 'default' END,
          1,
          'Order cancelled - Order ID: ' || OLD.order_id,
          CASE 
            WHEN OLD.selected_accessories[i] = 'Straw Cap' AND OLD.selected_color = 'obsidian' THEN a.stock_black - 1
            WHEN OLD.selected_accessories[i] = 'Straw Cap' AND OLD.selected_color = 'graphite' THEN a.stock_grey - 1
            ELSE a.stock_default - 1
          END,
          CASE 
            WHEN OLD.selected_accessories[i] = 'Straw Cap' AND OLD.selected_color = 'obsidian' THEN a.stock_black
            WHEN OLD.selected_accessories[i] = 'Straw Cap' AND OLD.selected_color = 'graphite' THEN a.stock_grey
            ELSE a.stock_default
          END
        FROM accessories a
        WHERE a.name = OLD.selected_accessories[i];
      END LOOP;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS stock_restoration_trigger ON orders;
CREATE TRIGGER stock_restoration_trigger
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION handle_stock_restoration();
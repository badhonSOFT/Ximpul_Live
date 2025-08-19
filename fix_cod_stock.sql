-- Add order_id column to orders table
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS order_id TEXT;

-- Create function to generate order IDs
CREATE OR REPLACE FUNCTION generate_order_id()
RETURNS TEXT AS $$
DECLARE
    new_order_id TEXT;
    counter INTEGER;
BEGIN
    SELECT COUNT(*) + 1 INTO counter FROM orders;
    new_order_id := 'ORD-' || LPAD(counter::TEXT, 5, '0');
    
    WHILE EXISTS (SELECT 1 FROM orders WHERE order_id = new_order_id) LOOP
        counter := counter + 1;
        new_order_id := 'ORD-' || LPAD(counter::TEXT, 5, '0');
    END LOOP;
    
    RETURN new_order_id;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate order_id
CREATE OR REPLACE FUNCTION set_order_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.order_id IS NULL THEN
        NEW.order_id := generate_order_id();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_order_id
    BEFORE INSERT ON orders
    FOR EACH ROW
    EXECUTE FUNCTION set_order_id();

-- Update existing orders with order_id
UPDATE public.orders 
SET order_id = 'ORD-' || LPAD(ROW_NUMBER() OVER (ORDER BY created_at)::TEXT, 5, '0')
WHERE order_id IS NULL;
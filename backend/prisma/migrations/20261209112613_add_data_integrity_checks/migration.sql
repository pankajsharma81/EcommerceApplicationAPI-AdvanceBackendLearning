-- This is an empty migration.

-- Product
ALTER TABLE "Product"
ADD CONSTRAINT "Product_stock_nonnegative_check"
CHECK ("stock" >= 0);

ALTER TABLE "Product"
ADD CONSTRAINT "Product_price_nonnegative_check"
CHECK ("price" >= 0);


-- Order
ALTER TABLE "Order"
ADD CONSTRAINT "Order_totalPrice_nonnegative_check"
CHECK ("totalPrice" >= 0);

ALTER TABLE "Order"
ADD CONSTRAINT "Order_totalItems_positive_check"
CHECK ("totalItems" > 0);


-- OrderItem
ALTER TABLE "OrderItem"
ADD CONSTRAINT "OrderItem_quantity_positive_check"
CHECK ("quantity" > 0);

ALTER TABLE "OrderItem"
ADD CONSTRAINT "OrderItem_priceAtPurchase_nonnegative_check"
CHECK ("priceAtPurchase" >= 0);


-- CartItem
ALTER TABLE "CartItem"
ADD CONSTRAINT "CartItem_quantity_positive_check"
CHECK ("quantity" > 0);
-- =============================================================================
-- CSDL: order_db (PostgreSQL 16) - Dịch vụ order-service (Tactical DDD)
-- Aggregate Root: orders | Entity con + Price Snapshot: order_items
-- =============================================================================

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    order_code VARCHAR(64) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    shipping_address VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING | PAID | CANCELLED
    total_amount NUMERIC(38, 2) NOT NULL DEFAULT 0.00,
    total_currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    notes VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(255) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    unit_price_amount NUMERIC(38, 2) NOT NULL,
    unit_price_currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    subtotal_amount NUMERIC(38, 2) NOT NULL,
    subtotal_currency VARCHAR(10) NOT NULL DEFAULT 'VND'
);

-- Dữ liệu đơn hàng mẫu minh họa Price Snapshot
INSERT INTO orders (
    order_code, customer_id, customer_name, customer_email,
    shipping_address, status, total_amount, total_currency, notes
) VALUES (
    'ORD-SAMPLE-20261210-001',
    2,
    'Lê Minh Tuyên',
    'tuyenlm@haui.edu.vn',
    'Đại học Công nghiệp Hà Nội, Bắc Từ Liêm, Hà Nội',
    'PENDING',
    23280000.00,
    'VND',
    'Đơn hàng mẫu kiểm tra Price Snapshot'
) ON CONFLICT (order_code) DO NOTHING;

INSERT INTO order_items (
    order_id, product_id, product_name,
    unit_price_amount, unit_price_currency, quantity, subtotal_amount, subtotal_currency
)
SELECT o.id, 'CPU-AMD-R5-7600X', 'CPU AMD Ryzen 5 7600X', 5790000.00, 'VND', 1, 5790000.00, 'VND'
FROM orders o
WHERE o.order_code = 'ORD-SAMPLE-20261210-001'
  AND NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.product_id = 'CPU-AMD-R5-7600X');

INSERT INTO order_items (
    order_id, product_id, product_name,
    unit_price_amount, unit_price_currency, quantity, subtotal_amount, subtotal_currency
)
SELECT o.id, 'VGA-ASUS-RTX4070S-12G', 'Card màn hình ASUS Dual GeForce RTX 4070 SUPER 12GB', 17490000.00, 'VND', 1, 17490000.00, 'VND'
FROM orders o
WHERE o.order_code = 'ORD-SAMPLE-20261210-001'
  AND NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.product_id = 'VGA-ASUS-RTX4070S-12G');

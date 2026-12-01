-- ============================================================
--  QUERIES MẪU — Phone Store (SQL Server / T-SQL)
--  Dùng để test sau khi chạy:
--    database/sqlserver/01_schema.sql
--    database/sqlserver/02_seed_data.sql
--
--  Khác bản PostgreSQL:
--    ILIKE                        -> LIKE (collation mặc định không phân biệt hoa/thường)
--    to_tsvector @@ to_tsquery    -> LIKE (full-text cần tạo Full-Text Index)
--    json_agg / json_build_object -> FOR JSON PATH
--    LIMIT n OFFSET m             -> OFFSET m ROWS FETCH NEXT n ROWS ONLY
--    DATE_TRUNC('month', ...)     -> DATEFROMPARTS(YEAR(...), MONTH(...), 1)
--    GROUP BY khoá chính          -> GROUP BY đủ mọi cột không aggregate
-- ============================================================

USE phonestore_db;
GO
SET NOCOUNT ON;
GO


-- ─── 1. SẢN PHẨM ────────────────────────────────────────────

-- Danh sách sản phẩm (active) kèm tên hãng, danh mục, ảnh chính
SELECT
    p.id,
    p.name,
    p.slug,
    b.name          AS brand_name,
    c.name          AS category_name,
    p.price,
    p.sale_price,
    COALESCE(p.sale_price, p.price) AS current_price,
    CASE
        WHEN p.sale_price IS NOT NULL
        THEN CAST(ROUND((1.0 - p.sale_price / p.price) * 100, 0) AS INT)
        ELSE 0
    END             AS discount_percent,
    p.stock,
    pi.[image]      AS primary_image
FROM dbo.products p
LEFT JOIN dbo.brands         b  ON b.id = p.brand_id
LEFT JOIN dbo.categories     c  ON c.id = p.category_id
LEFT JOIN dbo.product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
WHERE p.is_active = 1
ORDER BY p.created_at DESC;


-- Tìm kiếm sản phẩm theo tên
-- (PostgreSQL dùng to_tsvector; SQL Server cần Full-Text Index mới dùng CONTAINS)
SELECT id, name, price
FROM dbo.products
WHERE name LIKE N'%iphone%'
  AND is_active = 1;


-- Lọc theo hãng
SELECT p.id, p.name, p.price
FROM dbo.products p
JOIN dbo.brands b ON b.id = p.brand_id
WHERE b.slug = N'apple'
  AND p.is_active = 1;


-- Lọc theo khoảng giá (dùng current_price = sale_price nếu có, ngược lại dùng price)
SELECT id, name, price, sale_price,
       COALESCE(sale_price, price) AS current_price
FROM dbo.products
WHERE COALESCE(sale_price, price) BETWEEN 5000000 AND 15000000
  AND is_active = 1
ORDER BY COALESCE(sale_price, price) ASC;


-- Phân trang sản phẩm (page 1, 12 sản phẩm/trang)
SELECT p.id, p.name, p.price, p.sale_price
FROM dbo.products p
WHERE p.is_active = 1
ORDER BY p.created_at DESC
OFFSET 0 ROWS FETCH NEXT 12 ROWS ONLY;   -- page 2: OFFSET 12, page 3: OFFSET 24


-- Chi tiết 1 sản phẩm + tất cả ảnh (JSON)
SELECT
    p.*,
    b.name AS brand_name,
    c.name AS category_name,
    (
        SELECT pi.id, pi.[image], pi.alt_text, pi.is_primary, pi.[order]
        FROM dbo.product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.[order]
        FOR JSON PATH
    ) AS images
FROM dbo.products p
LEFT JOIN dbo.brands     b ON b.id = p.brand_id
LEFT JOIN dbo.categories c ON c.id = p.category_id
WHERE p.id = 1;


-- ─── 2. THỐNG KÊ ADMIN ──────────────────────────────────────

-- Số sản phẩm theo hãng
SELECT b.name, COUNT(p.id) AS total_products
FROM dbo.brands b
LEFT JOIN dbo.products p ON p.brand_id = b.id AND p.is_active = 1
GROUP BY b.id, b.name
ORDER BY total_products DESC;


-- Doanh thu theo tháng
SELECT
    DATEFROMPARTS(YEAR(created_at), MONTH(created_at), 1) AS [month],
    COUNT(*)                        AS total_orders,
    SUM(total_price)                AS revenue
FROM dbo.orders
WHERE status = N'delivered'
GROUP BY DATEFROMPARTS(YEAR(created_at), MONTH(created_at), 1)
ORDER BY [month] DESC;


-- Đơn hàng theo trạng thái
SELECT status, COUNT(*) AS order_count
FROM dbo.orders
GROUP BY status
ORDER BY order_count DESC;


-- ─── 3. GIỎ HÀNG ────────────────────────────────────────────

-- Xem giỏ hàng của user (id = 1) kèm thông tin sản phẩm
SELECT
    ci.id,
    p.id            AS product_id,
    p.name          AS product_name,
    COALESCE(p.sale_price, p.price) AS unit_price,
    ci.quantity,
    COALESCE(p.sale_price, p.price) * ci.quantity AS subtotal,
    p.stock         AS available_stock
FROM dbo.cart_items ci
JOIN dbo.products p ON p.id = ci.product_id
WHERE ci.user_id = 1
ORDER BY ci.created_at;


-- Tổng giỏ hàng của user (id = 1)
SELECT
    COUNT(ci.id)    AS total_items,
    SUM(COALESCE(p.sale_price, p.price) * ci.quantity) AS total_price
FROM dbo.cart_items ci
JOIN dbo.products p ON p.id = ci.product_id
WHERE ci.user_id = 1;


-- ─── 4. ĐƠN HÀNG ────────────────────────────────────────────

-- Lịch sử đơn hàng của user (id = 1)
SELECT
    o.id,
    o.status,
    o.shipping_full_name,
    o.total_price,
    o.payment_method,
    o.created_at,
    COUNT(oi.id) AS total_items
FROM dbo.orders o
LEFT JOIN dbo.order_items oi ON oi.order_id = o.id
WHERE o.user_id = 1
GROUP BY o.id, o.status, o.shipping_full_name, o.total_price, o.payment_method, o.created_at
ORDER BY o.created_at DESC;


-- Chi tiết 1 đơn hàng (id = 1)
SELECT
    o.id            AS order_id,
    o.status,
    o.shipping_full_name,
    o.shipping_phone,
    o.shipping_address,
    o.payment_method,
    o.total_price,
    o.note,
    o.created_at,
    oi.id           AS item_id,
    oi.product_name,
    oi.product_image,
    oi.price        AS unit_price,
    oi.quantity,
    oi.price * oi.quantity AS subtotal
FROM dbo.orders o
JOIN dbo.order_items oi ON oi.order_id = o.id
WHERE o.id = 1;


-- Admin: tìm đơn hàng theo SĐT
SELECT o.*, u.email AS user_email
FROM dbo.orders o
LEFT JOIN dbo.users u ON u.id = o.user_id
WHERE o.shipping_phone LIKE N'090%'
ORDER BY o.created_at DESC;


-- ─── 5. USERS ────────────────────────────────────────────────

-- Danh sách users kèm số đơn hàng
SELECT
    u.id,
    u.email,
    u.full_name,
    u.role,
    u.is_active,
    COUNT(o.id) AS total_orders,
    COALESCE(SUM(o.total_price), 0) AS total_spent
FROM dbo.users u
LEFT JOIN dbo.orders o ON o.user_id = u.id AND o.status = N'delivered'
GROUP BY u.id, u.email, u.full_name, u.role, u.is_active
ORDER BY total_spent DESC;
GO

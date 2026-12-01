-- ============================================================
--  PHONE STORE — Database Schema (SQL Server / T-SQL)
--  Chuyển từ database/schema.sql (PostgreSQL)
--
--  Điểm khác biệt so với bản PostgreSQL:
--    SERIAL / BIGSERIAL     -> INT / BIGINT IDENTITY(1,1)
--    BOOLEAN                -> BIT
--    TIMESTAMPTZ / NOW()    -> DATETIME2 / SYSUTCDATETIME()
--    VARCHAR(n) / TEXT      -> NVARCHAR(n) / NVARCHAR(MAX)
--    JSONB                  -> NVARCHAR(MAX) (lưu JSON dạng chuỗi)
--    Trigger plpgsql        -> Trigger T-SQL AFTER UPDATE
--    GIN index (full-text, JSONB) -> bỏ (SQL Server cần full-text catalog)
--
--  Cách chạy:
--    SSMS:  mở file -> Execute (F5)
--    sqlcmd: sqlcmd -S . -E -C -f 65001 -i database/sqlserver/01_schema.sql
-- ============================================================

IF DB_ID(N'phonestore_db') IS NULL
    CREATE DATABASE phonestore_db;
GO
USE phonestore_db;
GO

-- ============================================================
--  XÓA BẢNG NẾU ĐÃ TỒN TẠI (thứ tự ngược FK)
-- ============================================================
IF OBJECT_ID(N'dbo.order_items','U')    IS NOT NULL DROP TABLE dbo.order_items;
IF OBJECT_ID(N'dbo.orders','U')         IS NOT NULL DROP TABLE dbo.orders;
IF OBJECT_ID(N'dbo.cart_items','U')     IS NOT NULL DROP TABLE dbo.cart_items;
IF OBJECT_ID(N'dbo.carts','U')          IS NOT NULL DROP TABLE dbo.carts;
IF OBJECT_ID(N'dbo.product_images','U') IS NOT NULL DROP TABLE dbo.product_images;
IF OBJECT_ID(N'dbo.products','U')       IS NOT NULL DROP TABLE dbo.products;
IF OBJECT_ID(N'dbo.categories','U')     IS NOT NULL DROP TABLE dbo.categories;
IF OBJECT_ID(N'dbo.brands','U')         IS NOT NULL DROP TABLE dbo.brands;
IF OBJECT_ID(N'dbo.user_roles','U')     IS NOT NULL DROP TABLE dbo.user_roles;
IF OBJECT_ID(N'dbo.users','U')          IS NOT NULL DROP TABLE dbo.users;
IF OBJECT_ID(N'dbo.roles','U')          IS NOT NULL DROP TABLE dbo.roles;
GO

-- ============================================================
--  BẢNG 1: roles
-- ============================================================
CREATE TABLE dbo.roles (
    id          INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    name        NVARCHAR(50)      NOT NULL UNIQUE,   -- 'user', 'admin'
    description NVARCHAR(255)     NOT NULL DEFAULT N'',
    created_at  DATETIME2(0)      NOT NULL DEFAULT SYSUTCDATETIME()
);

INSERT INTO dbo.roles (name, description) VALUES
    (N'user',  N'Khách hàng thông thường'),
    (N'admin', N'Quản trị viên hệ thống');
GO

-- ============================================================
--  BẢNG 2: users
-- ============================================================
CREATE TABLE dbo.users (
    id            BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    email         NVARCHAR(254)   NOT NULL UNIQUE,
    password      NVARCHAR(128)   NOT NULL,                    -- Django hashed password
    full_name     NVARCHAR(150)   NOT NULL,
    phone         NVARCHAR(15)    NOT NULL DEFAULT N'',
    address       NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    role          NVARCHAR(10)    NOT NULL DEFAULT N'user'
                                  CHECK (role IN (N'user', N'admin')),
    is_active     BIT             NOT NULL DEFAULT 1,
    is_staff      BIT             NOT NULL DEFAULT 0,          -- Truy cập Django admin
    is_superuser  BIT             NOT NULL DEFAULT 0,
    last_login    DATETIME2(0)    NULL,
    created_at    DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at    DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_users_email  ON dbo.users (email);
CREATE INDEX idx_users_role   ON dbo.users (role);
CREATE INDEX idx_users_active ON dbo.users (is_active);
GO

-- ============================================================
--  BẢNG 3: user_roles (nhiều-nhiều)
-- ============================================================
CREATE TABLE dbo.user_roles (
    id          BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    user_id     BIGINT      NOT NULL REFERENCES dbo.users(id) ON DELETE CASCADE,
    role_id     INT         NOT NULL REFERENCES dbo.roles(id) ON DELETE CASCADE,
    assigned_at DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    UNIQUE (user_id, role_id)
);

CREATE INDEX idx_user_roles_user ON dbo.user_roles (user_id);
CREATE INDEX idx_user_roles_role ON dbo.user_roles (role_id);
GO

-- ============================================================
--  BẢNG 4: brands
-- ============================================================
CREATE TABLE dbo.brands (
    id          INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    name        NVARCHAR(100)   NOT NULL UNIQUE,
    slug        NVARCHAR(120)   NOT NULL UNIQUE,   -- URL-friendly: 'apple', 'samsung'
    logo        NVARCHAR(255)   NULL,              -- Đường dẫn file ảnh logo
    description NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    is_active   BIT             NOT NULL DEFAULT 1,
    created_at  DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_brands_slug   ON dbo.brands (slug);
CREATE INDEX idx_brands_active ON dbo.brands (is_active);
GO

-- ============================================================
--  BẢNG 5: categories
-- ============================================================
CREATE TABLE dbo.categories (
    id          INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    name        NVARCHAR(100)   NOT NULL UNIQUE,
    slug        NVARCHAR(120)   NOT NULL UNIQUE,
    description NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    is_active   BIT             NOT NULL DEFAULT 1,
    created_at  DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_categories_slug   ON dbo.categories (slug);
CREATE INDEX idx_categories_active ON dbo.categories (is_active);
GO

-- ============================================================
--  BẢNG 6: products
-- ============================================================
CREATE TABLE dbo.products (
    id           BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    name         NVARCHAR(255)   NOT NULL,
    slug         NVARCHAR(300)   NOT NULL UNIQUE,  -- name + uuid ngắn
    brand_id     INT             NULL REFERENCES dbo.brands(id)     ON DELETE SET NULL,
    category_id  INT             NULL REFERENCES dbo.categories(id) ON DELETE SET NULL,
    description  NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    price        DECIMAL(12, 0)  NOT NULL CHECK (price >= 0),          -- Giá gốc (VNĐ)
    sale_price   DECIMAL(12, 0)  NULL     CHECK (sale_price >= 0),     -- Giá KM, NULL = không KM
    stock        INT             NOT NULL DEFAULT 0 CHECK (stock >= 0),
    specs        NVARCHAR(MAX)   NOT NULL DEFAULT N'{}',  -- JSON: {"ram":"8GB",...}
    is_active    BIT             NOT NULL DEFAULT 1,
    created_at   DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at   DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME(),

    -- Ràng buộc: giá KM phải nhỏ hơn giá gốc
    CONSTRAINT chk_sale_price CHECK (sale_price IS NULL OR sale_price < price)
);

CREATE INDEX idx_products_slug       ON dbo.products (slug);
CREATE INDEX idx_products_brand      ON dbo.products (brand_id);
CREATE INDEX idx_products_category   ON dbo.products (category_id);
CREATE INDEX idx_products_active     ON dbo.products (is_active);
CREATE INDEX idx_products_price      ON dbo.products (price);
CREATE INDEX idx_products_sale_price ON dbo.products (sale_price);
CREATE INDEX idx_products_stock      ON dbo.products (stock);
GO

-- ============================================================
--  BẢNG 7: product_images
-- ============================================================
CREATE TABLE dbo.product_images (
    id          BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    product_id  BIGINT      NOT NULL REFERENCES dbo.products(id) ON DELETE CASCADE,
    [image]     NVARCHAR(255) NOT NULL,        -- Relative path: 'products/iphone15.jpg'
    alt_text    NVARCHAR(200) NOT NULL DEFAULT N'',
    is_primary  BIT         NOT NULL DEFAULT 0,
    [order]     SMALLINT    NOT NULL DEFAULT 0, -- Thứ tự hiển thị
    created_at  DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_product_images_product ON dbo.product_images (product_id);
CREATE INDEX idx_product_images_primary ON dbo.product_images (product_id, is_primary);
GO

-- ============================================================
--  BẢNG 8: carts — mỗi user có đúng 1 giỏ hàng
-- ============================================================
CREATE TABLE dbo.carts (
    id         BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    user_id    BIGINT      NOT NULL UNIQUE REFERENCES dbo.users(id) ON DELETE CASCADE,
    created_at DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_carts_user ON dbo.carts (user_id);
GO

-- ============================================================
--  BẢNG 9: cart_items
-- ============================================================
CREATE TABLE dbo.cart_items (
    id          BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    cart_id     BIGINT      NOT NULL REFERENCES dbo.carts(id)    ON DELETE CASCADE,
    -- Giữ thêm user_id để query nhanh không cần JOIN carts
    -- Lưu ý: SQL Server không cho 2 đường CASCADE cùng trỏ về users,
    -- nên FK này để NO ACTION. Xoá user vẫn xoá sạch cart_items qua carts.
    user_id     BIGINT      NOT NULL REFERENCES dbo.users(id)    ON DELETE NO ACTION,
    product_id  BIGINT      NOT NULL REFERENCES dbo.products(id) ON DELETE CASCADE,
    quantity    INT         NOT NULL DEFAULT 1 CHECK (quantity >= 1),
    created_at  DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at  DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),

    -- Mỗi user chỉ có 1 dòng cho mỗi sản phẩm trong giỏ
    UNIQUE (user_id, product_id)
);

CREATE INDEX idx_cart_items_cart    ON dbo.cart_items (cart_id);
CREATE INDEX idx_cart_items_user    ON dbo.cart_items (user_id);
CREATE INDEX idx_cart_items_product ON dbo.cart_items (product_id);
GO

-- ============================================================
--  BẢNG 10: orders
-- ============================================================
CREATE TABLE dbo.orders (
    id                  BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    user_id             BIGINT      NULL REFERENCES dbo.users(id) ON DELETE SET NULL,
    status              NVARCHAR(20) NOT NULL DEFAULT N'pending'
                                     CHECK (status IN (N'pending', N'confirmed', N'shipping',
                                                       N'delivered', N'cancelled')),
    -- Snapshot thông tin giao hàng tại thời điểm đặt
    shipping_full_name  NVARCHAR(150) NOT NULL,
    shipping_phone      NVARCHAR(15)  NOT NULL,
    shipping_address    NVARCHAR(MAX) NOT NULL,
    payment_method      NVARCHAR(10)  NOT NULL DEFAULT N'cod'
                                      CHECK (payment_method IN (N'cod', N'bank')),
    note                NVARCHAR(MAX) NOT NULL DEFAULT N'',
    total_price         DECIMAL(12, 0) NOT NULL CHECK (total_price >= 0),
    created_at          DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at          DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_orders_user    ON dbo.orders (user_id);
CREATE INDEX idx_orders_status  ON dbo.orders (status);
CREATE INDEX idx_orders_created ON dbo.orders (created_at DESC);
CREATE INDEX idx_orders_payment ON dbo.orders (payment_method);
GO

-- ============================================================
--  BẢNG 11: order_items — snapshot giá tại lúc mua
-- ============================================================
CREATE TABLE dbo.order_items (
    id             BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    order_id       BIGINT      NOT NULL REFERENCES dbo.orders(id)   ON DELETE CASCADE,
    product_id     BIGINT      NULL     REFERENCES dbo.products(id) ON DELETE SET NULL,
    -- Snapshot: lưu lại tên & ảnh phòng khi sản phẩm bị xóa/đổi
    product_name   NVARCHAR(255) NOT NULL,
    product_image  NVARCHAR(500) NOT NULL DEFAULT N'',
    price          DECIMAL(12, 0) NOT NULL CHECK (price >= 0),   -- Giá tại lúc mua
    quantity       INT          NOT NULL CHECK (quantity >= 1),
    created_at     DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX idx_order_items_order   ON dbo.order_items (order_id);
CREATE INDEX idx_order_items_product ON dbo.order_items (product_id);
GO

-- ============================================================
--  TRIGGERS: tự động cập nhật updated_at
--  (thay cho function plpgsql update_updated_at_column)
-- ============================================================
CREATE TRIGGER trg_users_updated_at ON dbo.users AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.users SET updated_at = SYSUTCDATETIME()
    WHERE id IN (SELECT id FROM inserted);
END;
GO

CREATE TRIGGER trg_products_updated_at ON dbo.products AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.products SET updated_at = SYSUTCDATETIME()
    WHERE id IN (SELECT id FROM inserted);
END;
GO

CREATE TRIGGER trg_carts_updated_at ON dbo.carts AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.carts SET updated_at = SYSUTCDATETIME()
    WHERE id IN (SELECT id FROM inserted);
END;
GO

CREATE TRIGGER trg_cart_items_updated_at ON dbo.cart_items AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.cart_items SET updated_at = SYSUTCDATETIME()
    WHERE id IN (SELECT id FROM inserted);
END;
GO

CREATE TRIGGER trg_orders_updated_at ON dbo.orders AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.orders SET updated_at = SYSUTCDATETIME()
    WHERE id IN (SELECT id FROM inserted);
END;
GO

PRINT N'✓ Đã tạo schema phonestore_db (SQL Server).';
PRINT N'  Bước tiếp theo: chạy database/sqlserver/02_seed_data.sql';
GO

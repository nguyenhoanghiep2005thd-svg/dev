-- ============================================================
--  05_analytics_schema.sql  —  2 bảng analytics (port từ Django SQLite)
--
--  Nguồn: analytics_productview (5.629.968 dòng),
--         analytics_searchlog   (112.782 dòng)
--
--  Khác bản SQLite:
--    * Không tạo FK product_id/user_id. Bảng dbo.users bên SQL Server
--      chỉ có 5 user demo, còn analytics trỏ tới user id 1..500 của app;
--      thêm FK sẽ không load được. Index vẫn giữ đầy đủ để query nhanh.
--    * DATETIME -> DATETIME2(6) (giữ nguyên microsecond như Django).
--
--  Chạy trước 06_load_analytics.sql:
--    sqlcmd -S . -E -C -b -f 65001 -d phonestore_db -i 05_analytics_schema.sql
-- ============================================================

SET NOCOUNT ON;
GO

IF OBJECT_ID('dbo.analytics_productview', 'U') IS NOT NULL
    DROP TABLE dbo.analytics_productview;
GO
IF OBJECT_ID('dbo.analytics_searchlog', 'U') IS NOT NULL
    DROP TABLE dbo.analytics_searchlog;
GO

-- ─── analytics_productview ──────────────────────────────────
CREATE TABLE dbo.analytics_productview (
    id          BIGINT        IDENTITY(1,1) NOT NULL
                CONSTRAINT PK_analytics_productview PRIMARY KEY,
    session_key NVARCHAR(64)  NOT NULL,
    source      NVARCHAR(20)  NOT NULL,
    device      NVARCHAR(20)  NOT NULL,
    referrer    NVARCHAR(255) NOT NULL,
    user_agent  NVARCHAR(255) NOT NULL,
    ip_address  VARCHAR(39)   NULL,
    created_at  DATETIME2(6)  NOT NULL,
    product_id  BIGINT        NOT NULL,
    user_id     BIGINT        NULL
);
GO

CREATE INDEX ix_apv_session_key ON dbo.analytics_productview (session_key);
CREATE INDEX ix_apv_source      ON dbo.analytics_productview (source);
CREATE INDEX ix_apv_device      ON dbo.analytics_productview (device);
CREATE INDEX ix_apv_created_at  ON dbo.analytics_productview (created_at);
CREATE INDEX ix_apv_product_id  ON dbo.analytics_productview (product_id);
CREATE INDEX ix_apv_user_id     ON dbo.analytics_productview (user_id);
CREATE INDEX ix_apv_product_created ON dbo.analytics_productview (product_id, created_at);
CREATE INDEX ix_apv_session_created ON dbo.analytics_productview (session_key, created_at);
CREATE INDEX ix_apv_created_source  ON dbo.analytics_productview (created_at, source);
GO

-- ─── analytics_searchlog ────────────────────────────────────
CREATE TABLE dbo.analytics_searchlog (
    id           BIGINT       IDENTITY(1,1) NOT NULL
                 CONSTRAINT PK_analytics_searchlog PRIMARY KEY,
    keyword      NVARCHAR(150) NOT NULL,
    session_key  NVARCHAR(64)  NOT NULL,
    result_count INT           NOT NULL
                 CONSTRAINT chk_sl_result_count CHECK (result_count >= 0),
    device       NVARCHAR(20)  NOT NULL,
    created_at   DATETIME2(6)  NOT NULL,
    user_id      BIGINT        NULL
);
GO

CREATE INDEX ix_sl_keyword     ON dbo.analytics_searchlog (keyword);
CREATE INDEX ix_sl_session_key ON dbo.analytics_searchlog (session_key);
CREATE INDEX ix_sl_created_at  ON dbo.analytics_searchlog (created_at);
CREATE INDEX ix_sl_user_id     ON dbo.analytics_searchlog (user_id);
CREATE INDEX ix_sl_created_keyword ON dbo.analytics_searchlog (created_at, keyword);
GO

PRINT 'analytics_productview + analytics_searchlog: da tao xong.';

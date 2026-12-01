-- ============================================================
--  06_load_analytics.sql  —  Load 2 bảng analytics bằng BULK INSERT
--
--  Yêu cầu:
--    1) Đã chạy 05_analytics_schema.sql (tạo bảng + index).
--    2) Đã chạy export_analytics.py để có 2 file TSV:
--         database/sqlserver/data/analytics_productview.tsv  (~5.63M dòng)
--         database/sqlserver/data/analytics_searchlog.tsv    (~112k dòng)
--    3) Đường dẫn file bên dưới là tuyệt đối — sửa nếu repo nằm ổ khác.
--
--  Định dạng TSV: UTF-8, tab phân cột, header ở dòng 1.
--  Ô rỗng -> '' với cột NOT NULL, -> NULL với cột nullable
--  (đúng như dữ liệu gốc: referrer NOT NULL, ip_address/user_id nullable).
--
--  Index nonclustered được tạm bỏ trước khi BULK rồi tạo lại sau
--  (load nhanh hơn nhiều so với duy trì 9 index trong lúc insert).
--
--  Chạy:
--    sqlcmd -S . -E -C -b -f 65001 -d phonestore_db -i 06_load_analytics.sql
-- ============================================================

-- sqlcmd mặc định QUOTED_IDENTIFIER OFF, cần ON cho FOR XML/.value()
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

-- ─── 1. Xoá dữ liệu cũ ──────────────────────────────────────
TRUNCATE TABLE dbo.analytics_productview;
TRUNCATE TABLE dbo.analytics_searchlog;
PRINT N'[1/5] Da xoa du lieu cu.';
GO

-- ─── 2. Lưu DDL index nonclustered rồi tạm bỏ ───────────────
CREATE TABLE #idx_ddl (id INT IDENTITY(1,1) PRIMARY KEY, create_sql NVARCHAR(MAX));

INSERT INTO #idx_ddl (create_sql)
SELECT N'CREATE INDEX ' + QUOTENAME(i.name) + N' ON dbo.'
     + QUOTENAME(OBJECT_NAME(i.object_id)) + N' (' +
     STUFF((SELECT N', ' + QUOTENAME(c.name)
            FROM sys.index_columns ic
            JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
            WHERE ic.object_id = i.object_id AND ic.index_id = i.index_id
              AND ic.is_included_column = 0
            ORDER BY ic.key_ordinal
            FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 2, N'') + N');'
FROM sys.indexes i
WHERE i.object_id IN (OBJECT_ID('dbo.analytics_productview'), OBJECT_ID('dbo.analytics_searchlog'))
  AND i.type = 2           -- NONCLUSTERED
  AND i.is_primary_key = 0;

DECLARE @drop NVARCHAR(MAX) = N'';
SELECT @drop = @drop + N'DROP INDEX ' + QUOTENAME(i.name) + N' ON dbo.'
             + QUOTENAME(OBJECT_NAME(i.object_id)) + N';'
FROM sys.indexes i
WHERE i.object_id IN (OBJECT_ID('dbo.analytics_productview'), OBJECT_ID('dbo.analytics_searchlog'))
  AND i.type = 2 AND i.is_primary_key = 0;

EXEC sp_executesql @drop;
PRINT N'[2/5] Da tam bo index nonclustered.';
GO

-- ─── 3. BULK INSERT productview ─────────────────────────────
BULK INSERT dbo.analytics_productview
FROM 'D:\devops\database\sqlserver\data\analytics_productview.tsv'
WITH (
    FIRSTROW        = 2,       -- bỏ dòng header
    FIELDTERMINATOR = '0x09',  -- tab
    ROWTERMINATOR   = '0x0a',  -- \n
    CODEPAGE        = '65001', -- UTF-8
    KEEPIDENTITY,              -- giữ id 1..5629968 như app
    TABLOCK,
    MAXERRORS       = 0
);
PRINT N'[3/5] Da nap analytics_productview.';
GO

-- ─── 4. BULK INSERT searchlog ───────────────────────────────
BULK INSERT dbo.analytics_searchlog
FROM 'D:\devops\database\sqlserver\data\analytics_searchlog.tsv'
WITH (
    FIRSTROW        = 2,
    FIELDTERMINATOR = '0x09',
    ROWTERMINATOR   = '0x0a',
    CODEPAGE        = '65001',
    KEEPIDENTITY,
    TABLOCK,
    MAXERRORS       = 0
);
PRINT N'[4/5] Da nap analytics_searchlog.';
GO

-- ─── 5. Tạo lại index + đồng bộ identity ────────────────────
DECLARE @sql NVARCHAR(MAX), @n INT = 1, @max_id INT = (SELECT MAX(id) FROM #idx_ddl);
WHILE @n <= @max_id
BEGIN
    SELECT @sql = create_sql FROM #idx_ddl WHERE id = @n;
    EXEC sp_executesql @sql;
    SET @n += 1;
END;
PRINT N'[5/5] Da tao lai index nonclustered.';

DECLARE @max_pv BIGINT, @max_sl BIGINT;
SELECT @max_pv = COALESCE(MAX(id), 1) FROM dbo.analytics_productview;
SELECT @max_sl = COALESCE(MAX(id), 1) FROM dbo.analytics_searchlog;
DBCC CHECKIDENT (N'analytics_productview', RESEED, @max_pv);
DBCC CHECKIDENT (N'analytics_searchlog',   RESEED, @max_sl);
GO

-- ─── Kiểm tra ───────────────────────────────────────────────
SELECT 'analytics_productview' AS tbl, COUNT(*) AS [rows],
       MIN(id) AS min_id, MAX(id) AS max_id,
       MIN(created_at) AS first_seen, MAX(created_at) AS last_seen
FROM dbo.analytics_productview
UNION ALL
SELECT 'analytics_searchlog', COUNT(*), MIN(id), MAX(id),
       MIN(created_at), MAX(created_at)
FROM dbo.analytics_searchlog;

-- Top 5 sản phẩm được xem nhiều nhất (so được với app)
SELECT TOP 5 p.id, p.name, COUNT(*) AS views
FROM dbo.analytics_productview v
JOIN dbo.products p ON p.id = v.product_id
GROUP BY p.id, p.name
ORDER BY views DESC;
GO

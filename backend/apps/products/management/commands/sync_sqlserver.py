"""
Đồng bộ dữ liệu sản phẩm, hãng, danh mục và ảnh từ SQL Server (phonestore_db)
sang database của Django (SQLite / PostgreSQL) và (tuỳ chọn) xuất 20 sản phẩm
sang frontend/src/data/mockData.js làm dữ liệu fallback cho web.

Chạy:
    python manage.py sync_sqlserver
    python manage.py sync_sqlserver --server . --database phonestore_db --export-frontend --frontend-limit 20
"""
import json
import os
import subprocess
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils.text import slugify

from apps.products.models import Brand, Category, Product


PS_QUERY_SCRIPT = r"""
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$Server   = $env:SS_SERVER
$Database = $env:SS_DATABASE
$Username = $env:SS_USERNAME
$Password = $env:SS_PASSWORD

if ($Username) {
    $connStr = "Server=$Server;Initial Catalog=$Database;User Id=$Username;Password=$Password;TrustServerCertificate=True;Encrypt=False;"
} else {
    $connStr = "Server=$Server;Initial Catalog=$Database;Integrated Security=True;TrustServerCertificate=True;Encrypt=False;"
}

$conn = New-Object System.Data.SqlClient.SqlConnection($connStr)
$conn.Open()
$conn.ChangeDatabase($Database)

function Invoke-Query($sql) {
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $sql
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($cmd)
    $dt = New-Object System.Data.DataTable
    [void]$adapter.Fill($dt)
    $rows = @()
    foreach ($r in $dt.Rows) {
        $obj = [ordered]@{}
        foreach ($col in $dt.Columns) {
            $val = $r[$col.ColumnName]
            if ($val -is [System.DBNull]) {
                $obj[$col.ColumnName] = $null
            } else {
                $obj[$col.ColumnName] = $val
            }
        }
        $rows += $obj
    }
    return ,$rows
}

$brands = Invoke-Query @"
SELECT id, name, slug, description, CAST(is_active AS INT) AS is_active
FROM dbo.brands
ORDER BY id
"@

$categories = Invoke-Query @"
SELECT id, name, slug, description, CAST(is_active AS INT) AS is_active
FROM dbo.categories
ORDER BY id
"@

$products = Invoke-Query @"
SELECT
    p.id,
    p.name,
    p.slug,
    b.name AS brand_name,
    b.slug AS brand_slug,
    c.name AS category_name,
    c.slug AS category_slug,
    p.description,
    CAST(p.price AS BIGINT) AS price,
    CAST(p.sale_price AS BIGINT) AS sale_price,
    p.stock,
    p.specs,
    CAST(p.is_active AS INT) AS is_active,
    COALESCE(
        (SELECT TOP 1 pi.image FROM dbo.product_images pi WHERE pi.product_id = p.id AND pi.is_primary = 1 ORDER BY pi.[order], pi.id),
        (SELECT TOP 1 pi.image FROM dbo.product_images pi WHERE pi.product_id = p.id ORDER BY pi.[order], pi.id),
        ''
    ) AS image_url
FROM dbo.products p
LEFT JOIN dbo.brands b ON b.id = p.brand_id
LEFT JOIN dbo.categories c ON c.id = p.category_id
ORDER BY p.id
"@

$images = Invoke-Query @"
SELECT product_id, [image], alt_text, CAST(is_primary AS INT) AS is_primary, [order]
FROM dbo.product_images
ORDER BY product_id, is_primary DESC, [order], id
"@

$conn.Close()

$payload = [ordered]@{
    brands     = $brands
    categories = $categories
    products   = $products
    images     = $images
}
$payload | ConvertTo-Json -Depth 10 -Compress
"""


def _normalize_specs(raw_specs):
    if isinstance(raw_specs, dict):
        specs = dict(raw_specs)
    elif isinstance(raw_specs, str) and raw_specs.strip():
        try:
            specs = json.loads(raw_specs)
        except json.JSONDecodeError:
            specs = {}
    else:
        specs = {}

    if not isinstance(specs, dict):
        return {}

    cam = specs.get('camera')
    if isinstance(cam, dict):
        parts = [str(v) for v in cam.values() if v]
        specs['camera'] = ' + '.join(parts)
    return specs


def _select_diverse_products(products_list, limit):
    """Chọn đủ `limit` sản phẩm đa dạng hãng và phân khúc từ danh sách SQL Server."""
    if len(products_list) <= limit:
        return products_list

    selected = []
    seen_ids = set()

    # Vòng 1: lấy mỗi hãng ít nhất 1 sản phẩm để đa dạng thương hiệu
    seen_brands = set()
    for p in products_list:
        b = p.get('brand_name') or ''
        if b not in seen_brands:
            seen_brands.add(b)
            selected.append(p)
            seen_ids.add(p['id'])
            if len(selected) >= limit:
                return selected

    # Vòng 2: bổ sung theo thứ tự id đến khi đủ `limit`
    for p in products_list:
        if p['id'] not in seen_ids:
            selected.append(p)
            seen_ids.add(p['id'])
            if len(selected) >= limit:
                break
    return selected


class Command(BaseCommand):
    help = 'Đồng bộ sản phẩm từ SQL Server (phonestore_db) sang backend DB và frontend mockData.js'

    def add_arguments(self, parser):
        parser.add_argument('--server', default='.', help='SQL Server instance (mặc định: .)')
        parser.add_argument('--database', default='phonestore_db', help='Tên database SQL Server (mặc định: phonestore_db)')
        parser.add_argument('--username', default='', help='SQL username (để trống nếu dùng Windows Auth)')
        parser.add_argument('--password', default='', help='SQL password')
        parser.add_argument('--limit', type=int, default=0, help='Giới hạn số sản phẩm đồng bộ vào backend (0 = tất cả)')
        parser.add_argument(
            '--export-frontend',
            action='store_true',
            help='Xuất sản phẩm từ SQL Server sang frontend/src/data/mockData.js',
        )
        parser.add_argument(
            '--frontend-limit',
            type=int,
            default=20,
            help='Số sản phẩm xuất sang frontend/src/data/mockData.js (mặc định: 20)',
        )

    def _fetch_sqlserver_data(self, server, database, username, password):
        env = os.environ.copy()
        env['SS_SERVER'] = server
        env['SS_DATABASE'] = database
        env['SS_USERNAME'] = username or ''
        env['SS_PASSWORD'] = password or ''
        cmd = [
            'powershell',
            '-NoProfile',
            '-NonInteractive',
            '-Command',
            PS_QUERY_SCRIPT,
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', env=env)
        if res.returncode != 0:
            raise CommandError(f'Không kết nối được SQL Server ({server}/{database}): {res.stderr.strip() or res.stdout.strip()}')

        out = res.stdout.strip()
        if not out:
            raise CommandError('SQL Server không trả về dữ liệu.')
        return json.loads(out)

    def handle(self, *args, **options):
        data = self._fetch_sqlserver_data(
            options['server'],
            options['database'],
            options['username'],
            options['password'],
        )

        ss_brands = data.get('brands') or []
        ss_categories = data.get('categories') or []
        ss_products = data.get('products') or []
        ss_images = data.get('images') or []

        if options['limit'] and options['limit'] > 0:
            ss_products = ss_products[:options['limit']]

        # ── 1. Đồng bộ Brands ────────────────────────────────────────────────
        brand_map = {}
        for b in ss_brands:
            slug = b.get('slug') or slugify(b['name'])
            obj = Brand.objects.filter(slug=slug).first() or Brand.objects.filter(name=b['name']).first()
            if obj:
                obj.name = b['name']
                obj.slug = slug
                obj.description = b.get('description') or ''
                obj.is_active = bool(b.get('is_active', 1))
                obj.save(update_fields=['name', 'slug', 'description', 'is_active'])
            else:
                obj = Brand.objects.create(
                    name=b['name'],
                    slug=slug,
                    description=b.get('description') or '',
                    is_active=bool(b.get('is_active', 1)),
                )
            brand_map[b['name']] = obj

        # ── 2. Đồng bộ Categories ────────────────────────────────────────────
        cat_map = {}
        for c in ss_categories:
            slug = c.get('slug') or slugify(c['name'])
            obj = Category.objects.filter(slug=slug).first() or Category.objects.filter(name=c['name']).first()
            if obj:
                obj.name = c['name']
                obj.slug = slug
                obj.description = c.get('description') or ''
                obj.is_active = bool(c.get('is_active', 1))
                obj.save(update_fields=['name', 'slug', 'description', 'is_active'])
            else:
                obj = Category.objects.create(
                    name=c['name'],
                    slug=slug,
                    description=c.get('description') or '',
                    is_active=bool(c.get('is_active', 1)),
                )
            cat_map[c['name']] = obj

        # ── 3. Đồng bộ Products ──────────────────────────────────────────────
        created_count = 0
        updated_count = 0
        for p in ss_products:
            slug = p.get('slug') or slugify(p['name'])
            specs = _normalize_specs(p.get('specs'))
            brand_obj = brand_map.get(p.get('brand_name'))
            cat_obj = cat_map.get(p.get('category_name'))
            price = Decimal(str(p['price']))
            sale_price = Decimal(str(p['sale_price'])) if p.get('sale_price') is not None else None
            stock = int(p.get('stock') or 0)
            image_url = (p.get('image_url') or '').strip()
            is_active = bool(p.get('is_active', 1))

            prod = Product.objects.filter(slug=slug).first() or Product.objects.filter(name=p['name']).first()
            if prod:
                prod.name = p['name']
                prod.brand = brand_obj
                prod.category = cat_obj
                prod.description = p.get('description') or ''
                prod.price = price
                prod.sale_price = sale_price
                prod.stock = stock
                prod.specs = specs
                prod.is_active = is_active
                if image_url:
                    prod.image_url = image_url
                prod.save()
                updated_count += 1
            else:
                Product.objects.create(
                    name=p['name'],
                    slug=slug,
                    brand=brand_obj,
                    category=cat_obj,
                    description=p.get('description') or '',
                    price=price,
                    sale_price=sale_price,
                    stock=stock,
                    image_url=image_url,
                    specs=specs,
                    is_active=is_active,
                )
                created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'✓ Đã đồng bộ từ SQL Server ({options["server"]}/{options["database"]}): '
                f'+{created_count} mới, {updated_count} cập nhật (tổng {Product.objects.count()} sản phẩm trong web DB).'
            )
        )

        # ── 4. Xuất mockData.js cho frontend (nếu yêu cầu) ───────────────────
        if options['export_frontend']:
            self._export_frontend(ss_brands, ss_products, ss_images, options['frontend_limit'])

    def _export_frontend(self, ss_brands, ss_products, ss_images, limit):
        frontend_mock = Path(settings.BASE_DIR).parent / 'frontend' / 'src' / 'data' / 'mockData.js'
        if not frontend_mock.parent.exists():
            raise CommandError(f'Không tìm thấy thư mục frontend: {frontend_mock.parent}')

        active_products = [p for p in ss_products if p.get('is_active', 1)]
        picked = _select_diverse_products(active_products, limit)

        # Map product_id -> images list từ SQL Server
        imgs_by_pid = {}
        for img in ss_images:
            imgs_by_pid.setdefault(img['product_id'], []).append(img)

        # Lấy id thực tế từ Django DB để link /products/:id khớp 100% khi backend bật
        django_ids_by_slug = dict(Product.objects.values_list('slug', 'id'))
        django_ids_by_name = dict(Product.objects.values_list('name', 'id'))
        django_views_by_id = dict(Product.objects.values_list('id', 'view_count'))

        brand_colors = {
            'Apple': ('#1d1d1f', '#f5f5f7'),
            'Samsung': ('#1428a0', '#e8eaf6'),
            'Xiaomi': ('#ff6900', '#fff3e0'),
            'OPPO': ('#1a1a2e', '#e8f5e9'),
            'Vivo': ('#415fff', '#e3f2fd'),
            'Realme': ('#b78103', '#fffde7'),
            'Google': ('#4285f4', '#e8f0fe'),
        }

        brands_js = []
        for idx, b in enumerate(ss_brands, start=1):
            color, bg = brand_colors.get(b['name'], ('#374151', '#f3f4f6'))
            brands_js.append({
                'id': b['id'],
                'name': b['name'],
                'slug': b.get('slug') or slugify(b['name']),
                'logo': None,
                'color': color,
                'bg': bg,
            })

        products_js = []
        for idx, p in enumerate(picked):
            pid = django_ids_by_slug.get(p['slug']) or django_ids_by_name.get(p['name']) or p['id']
            price = int(p['price'])
            sale_price = int(p['sale_price']) if p.get('sale_price') is not None else None
            current_price = sale_price if sale_price else price
            discount_percent = int((1 - sale_price / price) * 100) if (sale_price and price > 0) else 0
            stock = int(p.get('stock') or 0)
            specs = _normalize_specs(p.get('specs'))

            raw_imgs = imgs_by_pid.get(p['id'], [])
            primary_image = (p.get('image_url') or '').strip()
            if not primary_image and raw_imgs:
                primary_image = raw_imgs[0]['image']

            images_arr = [
                {
                    'id': i + 1,
                    'image': im['image'],
                    'alt_text': im.get('alt_text') or p['name'],
                    'is_primary': bool(im.get('is_primary', i == 0)),
                }
                for i, im in enumerate(raw_imgs)
            ] or ([{
                'id': 1,
                'image': primary_image,
                'alt_text': p['name'],
                'is_primary': True,
            }] if primary_image else [])

            cat_name = p.get('category_name') or ''
            view_count = django_views_by_id.get(pid, 0)

            products_js.append({
                'id': pid,
                'name': p['name'],
                'slug': p['slug'],
                'brand_name': p.get('brand_name') or '',
                'category_name': cat_name,
                'price': price,
                'sale_price': sale_price,
                'current_price': current_price,
                'discount_percent': discount_percent,
                'stock': stock,
                'in_stock': stock > 0,
                'primary_image': primary_image,
                'images': images_arr,
                'specs': specs,
                'description': p.get('description') or '',
                'view_count': view_count,
                'avg_rating': 5.0,
                'review_count': 2,
                'is_featured': cat_name == 'Cao cấp' or idx < 8,
                'is_new': idx < 8 or idx >= len(picked) - 4,
                'is_hot': discount_percent >= 8 or view_count > 0 or idx < 8,
            })

        content = (
            '// Tự động đồng bộ từ SQL Server (phonestore_db) qua: python manage.py sync_sqlserver --export-frontend\n'
            f'// Gồm {len(brands_js)} hãng và {len(products_js)} sản phẩm dùng làm fallback khi backend offline.\n\n'
            f'export const brands = {json.dumps(brands_js, ensure_ascii=False, indent=2)}\n\n'
            f'export const products = {json.dumps(products_js, ensure_ascii=False, indent=2)}\n\n'
            'export const featuredProducts = products.filter((p) => p.is_featured)\n'
            'export const newProducts      = products.filter((p) => p.is_new)\n'
            'export const hotProducts      = products.filter((p) => p.is_hot)\n'
        )
        frontend_mock.write_text(content, encoding='utf-8')
        self.stdout.write(
            self.style.SUCCESS(
                f'✓ Đã xuất {len(products_js)} sản phẩm & {len(brands_js)} hãng từ SQL Server sang {frontend_mock}'
            )
        )

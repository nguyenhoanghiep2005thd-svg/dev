"""
Sinh dữ liệu hành vi lớn (lượt xem, tìm kiếm, đơn hàng) để phục vụ demo
phân tích dữ liệu và gợi ý. Chạy:

    python manage.py seed_bulk --target-gb 3 --days 120

Mặc định dừng khi kích thước file CSDL đạt >= 3 GiB (ít nhất 3GB).
"""
import os
import random
import time
import uuid
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import connection, transaction
from django.utils import timezone

from apps.accounts.models import User
from apps.orders.models import Order, OrderItem
from apps.products.models import Brand, Category, Product

from ...models import ProductView, SearchLog

SOURCE_POOL = (
    [ProductView.Source.DIRECT] * 30
    + [ProductView.Source.SEARCH] * 30
    + [ProductView.Source.CATEGORY] * 20
    + [ProductView.Source.HOME] * 12
    + [ProductView.Source.RECOMMEND] * 8
)

REFERRERS = [
    '',
    '',
    '',
    'https://www.google.com/search?q=dien+thoai',
    'https://www.facebook.com/',
    'https://www.tiktok.com/',
    'https://phonestore.vn/products',
    'https://phonestore.vn/products?brand=apple',
    'https://phonestore.vn/?utm_source=newsletter',
    'https://shopee.vn/',
    'https://zalo.me/',
    'https://www.youtube.com/',
]

USER_AGENTS = [
    ('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1', 'Mobile'),
    ('Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Mobile Safari/537.36', 'Mobile'),
    ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', 'Desktop'),
    ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', 'Desktop'),
    ('Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1', 'Tablet'),
    ('Mozilla/5.0 (Linux; Android 13; Xiaomi 13 Lite) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36', 'Mobile'),
]

IP_PREFIXES = ['113.161', '171.244', '14.161', '27.72', '42.112', '58.186', '116.96', '222.252']

GENERIC_KEYWORDS = [
    'điện thoại', 'iphone', 'samsung', 'xiaomi', 'oppo', 'redmi', 'galaxy',
    'điện thoại dưới 10 triệu', 'điện thoại dưới 5 triệu', 'điện thoại cao cấp',
    'iphone giá rẻ', 'samsung giá rẻ', 'xiaomi giá rẻ', 'điện thoại chụp ảnh đẹp',
    'điện thoại pin trâu', 'điện thoại gaming', 'điện thoại 5g',
    'iphone 15', 'iphone 15 pro max', 'galaxy s24 ultra', 'xiaomi 14',
    'oppo reno', 'redmi note 13', 'galaxy a55', 'điện thoại mới nhất',
    'trả góp điện thoại', 'thu cũ đổi mới', 'phụ kiện điện thoại',
    'điện thoại tầm trung', 'điện thoại sinh viên', 'điện thoại cho người già',
]

FIRST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ']
MIDDLE_NAMES = ['Văn', 'Thị', 'Minh', 'Quang', 'Hồng', 'Đức', 'Thanh', 'Ngọc', 'Tuấn', 'Mỹ']
LAST_NAMES = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Hải', 'Hiếu', 'Hùng', 'Khánh', 'Lan', 'Linh', 'Long', 'Mai', 'Nam', 'Nga', 'Nhung', 'Phúc', 'Quân', 'Sơn', 'Tâm', 'Thảo', 'Trang', 'Trung', 'Tú', 'Vân', 'Việt', 'Yến']

CITIES = [
    'Số 12 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    'Số 45 Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh',
    'Số 78 Trần Duy Hưng, Phường Trung Hoà, Quận Cầu Giấy, Hà Nội',
    'Số 21 Bà Triệu, Phường Hàng Bài, Quận Hoàn Kiếm, Hà Nội',
    'Số 99 Nguyễn Văn Linh, Phường Nam Dương, Quận Hải Châu, Đà Nẵng',
    'Số 3 Hùng Vương, Phường Thới Bình, Quận Ninh Kiều, Cần Thơ',
    'Số 17 Lạch Tray, Phường Đằng Giang, Quận Ngô Quyền, Hải Phòng',
]


def gb_to_bytes(value):
    return int(float(value) * 1024 ** 3)


class Command(BaseCommand):
    help = 'Sinh dữ liệu hành vi (lượt xem / tìm kiếm / đơn hàng) tới khi CSDL đạt dung lượng mục tiêu'

    def add_arguments(self, parser):
        parser.add_argument('--target-gb', type=float, default=3.0,
                            help='Dung lượng tối thiểu của CSDL (GiB). Mặc định 3')
        parser.add_argument('--days', type=int, default=120,
                            help='Trải dữ liệu trong bao nhiêu ngày gần nhất. Mặc định 120')
        parser.add_argument('--batch', type=int, default=12000,
                            help='Số lượt xem mỗi lần ghi. Mặc định 12000')
        parser.add_argument('--orders', type=int, default=30000,
                            help='Số đơn hàng mẫu cần tạo. Mặc định 30000')
        parser.add_argument('--customers', type=int, default=400,
                            help='Số khách hàng mẫu cần tạo. Mặc định 400')
        parser.add_argument('--skip-orders', action='store_true', help='Không tạo đơn hàng mẫu')

    # ── Helpers ───────────────────────────────────────────────────────────────
    def db_size(self):
        path = connection.settings_dict.get('NAME')
        total = 0
        for suffix in ('', '-wal', '-shm'):
            try:
                total += os.path.getsize(f'{path}{suffix}')
            except OSError:
                pass
        return total

    @staticmethod
    def human(size):
        return f'{size / 1024 ** 3:.2f} GB' if size >= 1024 ** 3 else f'{size / 1024 ** 2:.1f} MB'

    def tune_sqlite(self):
        if connection.vendor != 'sqlite':
            return
        with connection.cursor() as cursor:
            cursor.execute('PRAGMA journal_mode=MEMORY')
            cursor.execute('PRAGMA synchronous=OFF')
            cursor.execute('PRAGMA cache_size=-200000')
            cursor.execute('PRAGMA temp_store=MEMORY')
            cursor.execute('PRAGMA locking_mode=EXCLUSIVE')

    def restore_sqlite(self):
        if connection.vendor != 'sqlite':
            return
        with connection.cursor() as cursor:
            cursor.execute('PRAGMA synchronous=NORMAL')
            cursor.execute('PRAGMA locking_mode=NORMAL')
            cursor.execute('PRAGMA journal_mode=DELETE')

    # ── Main ─────────────────────────────────────────────────────────────────
    def handle(self, *args, **options):
        target = gb_to_bytes(options['target_gb'])
        days = max(int(options['days']), 1)
        batch_size = max(int(options['batch']), 500)
        order_target = 0 if options['skip_orders'] else max(int(options['orders']), 0)

        products = list(Product.objects.all().only('id', 'name', 'brand_id', 'category_id', 'price'))
        if not products:
            self.stderr.write(self.style.ERROR('Chưa có sản phẩm. Hãy chạy: python manage.py seed_data'))
            return

        size = self.db_size()
        self.stdout.write(self.style.NOTICE(
            f'Dung lượng hiện tại: {self.human(size)} — mục tiêu: {self.human(target)}'))

        self._seed_customers(options['customers'])
        if order_target:
            self._seed_orders(order_target, days)

        if size >= target:
            self.stdout.write(self.style.SUCCESS('CSDL đã đạt dung lượng mục tiêu, bỏ qua bước sinh lượt xem.'))
            self._report()
            return

        self.tune_sqlite()
        now = timezone.now()
        day_bases = [now - timedelta(days=days - 1 - d) for d in range(days)]
        # Gom sản phẩm theo danh mục để phiên xem có "cụm" sản phẩm giống người thật
        clusters = {}
        for product in products:
            clusters.setdefault(product.category_id, []).append(product)
        cluster_products = [c for c in clusters.values() if c] or [products]
        product_weights = [1.0 / (rank + 1) ** 0.6 for rank in range(len(products))]

        user_pool = list(User.objects.values_list('id', flat=True)[:5000]) or [None]
        keyword_pool = GENERIC_KEYWORDS + [p.name for p in products] + [
            f'{p.name} giá bao nhiêu' for p in products[:6]
        ]

        views_created = 0
        searches_created = 0
        per_product = {}
        started = time.time()
        last_report = 0
        backoff = 0

        self.stdout.write('Bắt đầu sinh lượt xem...')
        try:
            while True:
                views_batch = []
                searches_batch = []
                sessions = max(batch_size // 6, 100)
                for _ in range(sessions):
                    session_key = uuid.uuid4().hex
                    device_ua = random.choice(USER_AGENTS)
                    device = device_ua[1]
                    referrer = random.choice(REFERRERS)
                    source = random.choice(SOURCE_POOL)
                    ip = f'{random.choice(IP_PREFIXES)}.{random.randint(1, 254)}'
                    user_id = random.choice(user_pool) if random.random() < 0.45 else None
                    cluster = random.choice(cluster_products)
                    day = random.choice(day_bases)
                    for _ in range(6):
                        product = random.choices(cluster, k=1)[0] if random.random() < 0.8 \
                            else random.choices(products, weights=product_weights, k=1)[0]
                        created = day + timedelta(seconds=random.randint(0, 86399))
                        views_batch.append(ProductView(
                            product_id=product.id, user_id=user_id, session_key=session_key,
                            source=source, device=device, referrer=referrer,
                            user_agent=device_ua[0][:255], ip_address=ip, created_at=created,
                        ))
                        per_product[product.id] = per_product.get(product.id, 0) + 1
                    if random.random() < 0.12:
                        searches_batch.append(SearchLog(
                            keyword=random.choice(keyword_pool)[:150],
                            user_id=user_id, session_key=session_key,
                            result_count=random.choice([0, 1, 2, 3, 5, 8, 12, 18, 24]),
                            device=device, created_at=day + timedelta(seconds=random.randint(0, 86399)),
                        ))

                try:
                    with transaction.atomic():
                        ProductView.objects.bulk_create(views_batch, batch_size=len(views_batch))
                        if searches_batch:
                            SearchLog.objects.bulk_create(searches_batch, batch_size=len(searches_batch))
                    backoff = 0
                except Exception as exc:  # SQLite bận khi dev server đang chạy
                    backoff += 1
                    if backoff > 5:
                        raise
                    self.stderr.write(self.style.WARNING(f'Ghi lỗi ({exc}) — thử lại sau 2s...'))
                    time.sleep(2)
                    continue

                views_created += len(views_batch)
                searches_created += len(searches_batch)
                size = self.db_size()

                if views_created - last_report >= 200_000 or size >= target:
                    last_report = views_created
                    elapsed = max(time.time() - started, 0.001)
                    rate = int(views_created / elapsed)
                    remain = max(target - size, 0)
                    eta = int(remain / max(size / elapsed, 1))
                    self.stdout.write(
                        f'  {views_created:>11,} lượt xem | {self.human(size):>9} '
                        f'/ {self.human(target)} | {rate:,} rows/s | còn ~{eta}s')

                if size >= target:
                    break
        except KeyboardInterrupt:
            self.stderr.write(self.style.WARNING('Đã dừng theo yêu cầu — dữ liệu ghi được vẫn giữ nguyên.'))
        finally:
            self.restore_sqlite()

        self.stdout.write(self.style.NOTICE('Đang cập nhật bộ đếm lượt xem cho từng sản phẩm...'))
        for product in Product.objects.all():
            Product.objects.filter(pk=product.pk).update(
                view_count=per_product.get(product.pk, product.view_count))
        self._report()

    # ── Seed khách hàng & đơn hàng ───────────────────────────────────────────
    def _seed_customers(self, count):
        existing = User.objects.count()
        need = max(count - existing, 0)
        if not need:
            return
        users = []
        for i in range(need):
            full_name = f'{random.choice(FIRST_NAMES)} {random.choice(MIDDLE_NAMES)} {random.choice(LAST_NAMES)}'
            users.append(User(
                email=f'customer{existing + i:05d}@phonestore.demo',
                full_name=full_name,
                phone=f'09{random.randint(10000000, 99999999)}',
                address=random.choice(CITIES),
                password='!',  # tài khoản seed không đăng nhập được
            ))
        User.objects.bulk_create(users, batch_size=1000)
        self.stdout.write(self.style.SUCCESS(f'✓ Tạo {need} khách hàng mẫu'))

    def _seed_orders(self, count, days):
        if Order.objects.count() >= count:
            return
        products = list(Product.objects.all()[:30])
        users = list(User.objects.order_by('-id')[:600])
        if not products or not users:
            return

        now = timezone.now()
        orders = []
        grouped_items = []  # song song với orders: danh sách OrderItem chưa gán order_id
        statuses = ['delivered'] * 55 + ['shipping'] * 15 + ['confirmed'] * 12 + ['pending'] * 13 + ['cancelled'] * 5
        payments = ['cod', 'bank', 'online']
        started = time.time()

        for _ in range(count):
            user = random.choice(users)
            created = now - timedelta(seconds=random.randint(0, days * 86400))
            order = Order(
                user_id=user.id, status=random.choice(statuses),
                shipping_full_name=user.full_name, shipping_phone=user.phone or '0900000000',
                shipping_email=user.email or '', shipping_address=user.address or random.choice(CITIES),
                payment_method=random.choice(payments), total_price=0,
                discount_amount=0, created_at=created, updated_at=created,
            )
            # Chi tiết đơn + tổng tiền tính từ chính các dòng hàng để số liệu luôn khớp
            lines = []
            total = 0
            chosen = random.sample(products, k=min(len(products), random.randint(1, 3)))
            for product in chosen:
                qty = random.randint(1, 2)
                total += product.current_price * qty
                lines.append(OrderItem(
                    product_id=product.id, product_name=product.name,
                    product_image=product.image_url, price=product.current_price,
                    quantity=qty, color='', storage='',
                ))
            order.total_price = total
            orders.append(order)
            grouped_items.append(lines)

        with transaction.atomic():
            Order.objects.bulk_create(orders, batch_size=2000)
            # Một số backend không trả pk từ bulk_create — đọc lại theo khóa thời gian
            if any(o.pk is None for o in orders):
                latest = list(Order.objects.order_by('-id')[:len(orders)])
                for order, saved in zip(orders, reversed(latest)):
                    if order.pk is None:
                        order.pk = saved.pk

        # created_at/updated_at dùng auto_now_add nên bulk_create ép về "hiện tại".
        # Rải lại mốc thời gian trên toàn cửa sổ `days` để biểu đồ doanh thu có phân bố thật.
        # (Giá trị đều do ta kiểm soát -> nội suy trực tiếp để tránh va chạm %-format khi DEBUG.)
        if orders and connection.vendor == 'sqlite':
            span = int(max(days, 1) * 86400)
            min_id = int(min(o.pk for o in orders if o.pk is not None))
            offset = f"CAST(ABS(RANDOM() / 9223372036854775807.0 * {span}) AS INTEGER)"
            with connection.cursor() as cur:
                cur.execute(
                    "UPDATE orders_order SET "
                    f"created_at = datetime('now', '-' || {offset} || ' seconds'), "
                    f"updated_at = datetime('now', '-' || {offset} || ' seconds') "
                    f"WHERE id >= {min_id}"
                )

        all_items = []
        for order, lines in zip(orders, grouped_items):
            for item in lines:
                item.order_id = order.pk
                all_items.append(item)
        with transaction.atomic():
            OrderItem.objects.bulk_create(all_items, batch_size=4000)

        self.stdout.write(self.style.SUCCESS(
            f'✓ Tạo {len(orders):,} đơn hàng + {len(all_items):,} chi tiết trong {int(time.time() - started)}s'))

    def _report(self):
        from django.db.models import Sum
        size = self.db_size()
        views = ProductView.objects.count()
        searches = SearchLog.objects.count()
        orders = Order.objects.count()
        self.stdout.write(self.style.SUCCESS('─' * 58))
        self.stdout.write(self.style.SUCCESS(f'  CSDL        : {self.human(size)} ({size:,} bytes)'))
        self.stdout.write(self.style.SUCCESS(f'  Lượt xem    : {views:,}'))
        self.stdout.write(self.style.SUCCESS(f'  Tìm kiếm    : {searches:,}'))
        self.stdout.write(self.style.SUCCESS(f'  Đơn hàng    : {orders:,}'))
        self.stdout.write(self.style.SUCCESS('─' * 58))

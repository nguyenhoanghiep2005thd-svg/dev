"""
Mở rộng danh mục sản phẩm để cửa hàng trông đầy đủ và giúp dữ liệu gợi ý /
phân tích phong phú hơn. Chạy sau `seed_data`:

    python manage.py seed_catalog
"""
import random

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.products.models import Brand, Category, Product

IMAGE_POOL = [
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80',
    'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80',
    'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80',
    'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80',
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80',
    'https://images.unsplash.com/photo-1567581935884-3349723552ca?w=600&q=80',
    'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&q=80',
    'https://images.unsplash.com/photo-1664478546384-d57ffe74a78c?w=600&q=80',
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80',
    'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600&q=80',
]

# (tên, hãng, danh mục, giá gốc, giá KM hoặc None, tồn kho)
CATALOG = [
    ('iPhone 16 Pro Max', 'Apple', 'Cao cấp', 37990000, 35990000, 40),
    ('iPhone 16', 'Apple', 'Cao cấp', 25990000, 23990000, 60),
    ('iPhone 14 Pro Max', 'Apple', 'Cao cấp', 29990000, 26990000, 35),
    ('iPhone 14', 'Apple', 'Cao cấp', 19990000, 17990000, 55),
    ('iPhone 13', 'Apple', 'Tầm trung', 15990000, 13990000, 80),
    ('iPhone 12', 'Apple', 'Tầm trung', 12990000, 10990000, 70),
    ('iPhone SE (2022)', 'Apple', 'Giá rẻ', 9990000, 8990000, 90),
    ('Samsung Galaxy S23 Ultra', 'Samsung', 'Cao cấp', 29990000, 25990000, 30),
    ('Samsung Galaxy S23', 'Samsung', 'Cao cấp', 21990000, 18990000, 45),
    ('Samsung Galaxy Z Fold 5', 'Samsung', 'Cao cấp', 40990000, 36990000, 18),
    ('Samsung Galaxy Z Flip 5', 'Samsung', 'Cao cấp', 25990000, 22990000, 22),
    ('Samsung Galaxy A35', 'Samsung', 'Tầm trung', 8490000, 7490000, 110),
    ('Samsung Galaxy A15', 'Samsung', 'Giá rẻ', 4490000, 3990000, 160),
    ('Samsung Galaxy M54', 'Samsung', 'Tầm trung', 8990000, 7990000, 95),
    ('Xiaomi 13T Pro', 'Xiaomi', 'Cao cấp', 16990000, 14990000, 48),
    ('Xiaomi 13T', 'Xiaomi', 'Tầm trung', 11990000, 10490000, 65),
    ('Xiaomi Redmi Note 13 Pro', 'Xiaomi', 'Tầm trung', 7490000, 6690000, 130),
    ('Xiaomi Redmi 12', 'Xiaomi', 'Giá rẻ', 3990000, 3490000, 180),
    ('POCO X6 Pro', 'Xiaomi', 'Tầm trung', 7990000, 6990000, 100),
    ('POCO F6', 'Xiaomi', 'Cao cấp', 11990000, 10990000, 55),
    ('OPPO Find X7 Ultra', 'OPPO', 'Cao cấp', 23990000, 21990000, 24),
    ('OPPO Reno 11', 'OPPO', 'Tầm trung', 10990000, 9690000, 75),
    ('OPPO A78', 'OPPO', 'Tầm trung', 6490000, 5790000, 120),
    ('OPPO A18', 'OPPO', 'Giá rẻ', 3290000, 2890000, 200),
    ('OPPO Find N3 Flip', 'OPPO', 'Cao cấp', 22990000, 20990000, 20),
    ('Vivo X100 Pro', 'Vivo', 'Cao cấp', 22990000, 20990000, 26),
    ('Vivo V30', 'Vivo', 'Tầm trung', 12990000, 11490000, 60),
    ('Vivo Y28', 'Vivo', 'Giá rẻ', 4290000, 3790000, 150),
    ('Vivo Y100', 'Vivo', 'Tầm trung', 6990000, 6290000, 85),
    ('Realme 12 Pro', 'Realme', 'Tầm trung', 9490000, 8490000, 70),
    ('Realme 11', 'Realme', 'Giá rẻ', 5290000, 4690000, 140),
    ('Realme C67', 'Realme', 'Giá rẻ', 4290000, 3790000, 175),
    ('Realme GT 5', 'Realme', 'Cao cấp', 13990000, 11990000, 40),
]

CHIPS = ['Snapdragon 8 Gen 3', 'Snapdragon 7 Gen 3', 'Dimensity 9200+', 'Exynos 2400', 'Apple A17 Pro', 'Apple A16 Bionic', 'Helio G99']
RAMS = ['6GB', '8GB', '12GB', '16GB']
STORAGES = [['128GB', '256GB'], ['256GB', '512GB'], ['128GB'], ['256GB', '512GB', '1TB']]
COLORS = [
    ['Đen', 'Trắng', 'Xanh'],
    ['Titan Đen', 'Titan Xám', 'Titan Tím'],
    ['Xanh Băng', 'Tím', 'Đen'],
    ['Hồng', 'Vàng', 'Xanh Lá'],
]


def build_specs(rng):
    return {
        'ram': rng.choice(RAMS),
        'storage': rng.choice(STORAGES),
        'colors': rng.choice(COLORS),
        'chip': rng.choice(CHIPS),
        'display': f'{rng.choice(["6.1", "6.5", "6.7", "6.8"])} inch AMOLED, 120Hz',
        'camera': f'{rng.choice([50, 64, 108, 200])}MP + {rng.choice([8, 12, 50])}MP + 2MP',
        'battery': f'{rng.choice([4500, 5000, 5500])} mAh, Sạc nhanh {rng.choice([33, 45, 67, 80, 120])}W',
        'os': rng.choice(['Android 14', 'iOS 17']),
    }


class Command(BaseCommand):
    help = 'Bổ sung danh mục sản phẩm phong phú (idempotent theo tên)'

    def handle(self, *args, **options):
        rng = random.Random(2024)
        brands = {b.name: b for b in Brand.objects.all()}
        categories = {c.name: c for c in Category.objects.all()}

        missing_brands = {name for _, name, _, _, _, _ in CATALOG} - set(brands)
        for name in missing_brands:
            brands[name], _ = Brand.objects.get_or_create(name=name)
        missing_cats = {cat for _, _, cat, _, _, _ in CATALOG} - set(categories)
        for name in missing_cats:
            categories[name], _ = Category.objects.get_or_create(name=name)

        created = 0
        for name, brand_name, cat_name, price, sale_price, stock in CATALOG:
            if Product.objects.filter(name=name).exists():
                continue
            specs = build_specs(rng)
            Product.objects.create(
                name=name,
                slug=slugify(name),
                brand=brands[brand_name],
                category=categories[cat_name],
                price=price,
                sale_price=sale_price,
                stock=stock,
                image_url=IMAGE_POOL[(created + len(name)) % len(IMAGE_POOL)],
                description=(
                    f'{name} chính hãng {brand_name} — thiết kế sang trọng, hiệu năng mạnh mẽ '
                    f'với chip {specs["chip"]}, màn hình {specs["display"]} và camera '
                    f'{specs["camera"]}. Bảo hành 12 tháng, trả góp 0%.'
                ),
                specs=specs,
            )
            created += 1

        total = Product.objects.count()
        self.stdout.write(self.style.SUCCESS(
            f'✓ Thêm {created} sản phẩm mới — tổng cộng {total} sản phẩm trong cửa hàng'))

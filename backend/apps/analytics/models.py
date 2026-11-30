from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.products.models import Product


class ProductView(models.Model):
    """Một lượt xem trang chi tiết sản phẩm — nền tảng cho gợi ý và thống kê."""

    class Source(models.TextChoices):
        DIRECT = 'direct', 'Truy cập trực tiếp'
        SEARCH = 'search', 'Tìm kiếm'
        CATEGORY = 'category', 'Danh mục'
        HOME = 'home', 'Trang chủ'
        RECOMMEND = 'recommend', 'Gợi ý'
        OTHER = 'other', 'Khác'

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name='views', verbose_name='Sản phẩm'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='product_views', verbose_name='Người dùng',
    )
    session_key = models.CharField(max_length=64, db_index=True, blank=True, verbose_name='Phiên truy cập')
    source = models.CharField(
        max_length=20, choices=Source.choices, default=Source.DIRECT, db_index=True,
        verbose_name='Nguồn truy cập',
    )
    device = models.CharField(max_length=20, db_index=True, blank=True, verbose_name='Thiết bị')
    referrer = models.CharField(max_length=255, blank=True, verbose_name='Trang giới thiệu')
    user_agent = models.CharField(max_length=255, blank=True, verbose_name='Trình duyệt')
    ip_address = models.GenericIPAddressField(null=True, blank=True, verbose_name='Địa chỉ IP')
    created_at = models.DateTimeField(default=timezone.now, db_index=True, verbose_name='Thời điểm')

    class Meta:
        verbose_name = 'Lượt xem sản phẩm'
        verbose_name_plural = 'Lượt xem sản phẩm'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['product', 'created_at']),
            models.Index(fields=['session_key', 'created_at']),
            models.Index(fields=['created_at', 'source']),
        ]

    def __str__(self):
        return f'{self.product_id} · {self.created_at:%d/%m/%Y %H:%M}'


class SearchLog(models.Model):
    """Từ khóa khách hàng tìm kiếm — dùng cho xu hướng tìm kiếm và phân tích nhu cầu."""

    keyword = models.CharField(max_length=150, db_index=True, verbose_name='Từ khóa')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='search_logs', verbose_name='Người dùng',
    )
    session_key = models.CharField(max_length=64, db_index=True, blank=True, verbose_name='Phiên truy cập')
    result_count = models.PositiveIntegerField(default=0, verbose_name='Số kết quả')
    device = models.CharField(max_length=20, blank=True, verbose_name='Thiết bị')
    created_at = models.DateTimeField(default=timezone.now, db_index=True, verbose_name='Thời điểm')

    class Meta:
        verbose_name = 'Lượt tìm kiếm'
        verbose_name_plural = 'Lượt tìm kiếm'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['created_at', 'keyword']),
        ]

    def __str__(self):
        return f'{self.keyword} ({self.created_at:%d/%m/%Y})'

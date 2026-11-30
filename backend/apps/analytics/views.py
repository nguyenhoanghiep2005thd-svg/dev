import os
from datetime import timedelta

from django.conf import settings
from django.db import connection
from django.db.models import Count, F, Max, Q, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin
from apps.orders.models import Order
from apps.products.models import Product
from apps.products.serializers import ProductListSerializer

from .models import ProductView, SearchLog
from .serializers import SearchLogSerializer, TrackViewSerializer

TRENDING_FALLBACK = [
    'iPhone 15 Pro Max', 'Samsung Galaxy S24 Ultra', 'Xiaomi 14',
    'OPPO Reno 12', 'Redmi Note 13', 'Galaxy A55',
]


def _session_key(request, body_key=''):
    return (body_key or request.headers.get('X-Session-Key') or request.query_params.get('session_key') or '')[:64]


def _host(request):
    return request.get_host().split(':')[0]


def _client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR', '')
    return (forwarded.split(',')[0].strip() or request.META.get('REMOTE_ADDR')) or None


def _device(user_agent=''):
    ua = (user_agent or '').lower()
    if any(t in ua for t in ('ipad', 'tablet')):
        return 'Tablet'
    if any(t in ua for t in ('iphone', 'android', 'mobile')):
        return 'Mobile'
    return 'Desktop'


def _source_from_referrer(referrer=''):
    ref = (referrer or '').lower()
    if 'search' in ref or 'google' in ref:
        return ProductView.Source.SEARCH
    if 'products' in ref:
        return ProductView.Source.CATEGORY
    if not ref:
        return ProductView.Source.DIRECT
    return ProductView.Source.OTHER


def _serialize_products(products, request, extra=None):
    """Trả danh sách sản phẩm theo đúng định dạng ProductListSerializer (+trường phụ)."""
    data = ProductListSerializer(products, many=True, context={'request': request}).data
    if extra:
        for item, extra_item in zip(data, extra):
            item.update(extra_item)
    return data


class TrackProductView(APIView):
    """POST /api/v1/analytics/view/ — ghi nhận một lượt xem chi tiết sản phẩm."""

    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = TrackViewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data

        product = Product.objects.filter(pk=payload['product_id'], is_active=True).first()
        if not product:
            return Response({'detail': 'Không tìm thấy sản phẩm.'}, status=status.HTTP_404_NOT_FOUND)

        user_agent = (request.META.get('HTTP_USER_AGENT') or '')[:255]
        referrer = (request.META.get('HTTP_REFERER') or '')[:255]
        session_key = _session_key(request, payload.get('session_key', ''))

        ProductView.objects.create(
            product=product,
            user=request.user if request.user.is_authenticated else None,
            session_key=session_key,
            source=payload.get('source') or _source_from_referrer(referrer),
            device=_device(user_agent),
            referrer=referrer,
            user_agent=user_agent,
            ip_address=_client_ip(request),
        )

        Product.objects.filter(pk=product.pk).update(view_count=F('view_count') + 1)
        product.refresh_from_db(fields=['view_count'])

        return Response({
            'product_id': product.pk,
            'view_count': product.view_count,
            'session_key': session_key,
        }, status=status.HTTP_201_CREATED)


class RecentlyViewedProducts(APIView):
    """GET /api/v1/analytics/recently-viewed/?session_key=... — sản phẩm đã xem gần đây."""

    permission_classes = (AllowAny,)

    def get(self, request):
        session_key = _session_key(request)
        limit = min(int(request.query_params.get('limit', 8) or 8), 20)
        cutoff = timezone.now() - timedelta(days=30)

        queryset = ProductView.objects.filter(created_at__gte=cutoff)
        if session_key:
            queryset = queryset.filter(session_key=session_key)
        elif request.user.is_authenticated:
            queryset = queryset.filter(user=request.user)
        else:
            return Response([])

        rows = list(
            queryset.values('product_id')
            .annotate(last_viewed=Max('created_at'))
            .order_by('-last_viewed')[:limit]
        )
        ids = [row['product_id'] for row in rows]
        products = {
            p.pk: p for p in Product.objects.filter(pk__in=ids, is_active=True)
            .select_related('brand', 'category').prefetch_related('images', 'reviews')
        }
        ordered = [products[i] for i in ids if i in products]
        return Response(_serialize_products(ordered, request))


class RelatedProducts(APIView):
    """GET /api/v1/analytics/related/<pk>/ — khách xem sản phẩm này cũng xem những sản phẩm nào."""

    permission_classes = (AllowAny,)

    def get(self, request, pk):
        limit = min(int(request.query_params.get('limit', 8) or 8), 12)
        product = Product.objects.filter(pk=pk, is_active=True).first()
        if not product:
            return Response({'detail': 'Không tìm thấy sản phẩm.'}, status=status.HTTP_404_NOT_FOUND)

        cutoff = timezone.now() - timedelta(days=60)
        session_keys = list(
            ProductView.objects.filter(product_id=product.pk, created_at__gte=cutoff)
            .exclude(session_key='')
            .values_list('session_key', flat=True)[:3000]
        )

        rows = []
        if session_keys:
            rows = list(
                ProductView.objects.filter(session_key__in=session_keys, created_at__gte=cutoff)
                .exclude(product_id=product.pk)
                .values('product_id')
                .annotate(score=Count('id'))
                .order_by('-score')[:limit * 2]
            )
        ids = [row['product_id'] for row in rows]
        products = {
            p.pk: p for p in Product.objects.filter(pk__in=ids, is_active=True)
            .select_related('brand', 'category').prefetch_related('images', 'reviews')
        }
        ordered = [products[i] for i in ids if i in products][:limit]

        if len(ordered) < limit and product.category_id:
            existing = {p.pk for p in ordered}
            extra = (
                Product.objects.filter(category_id=product.category_id, is_active=True)
                .exclude(pk__in=list(existing | {product.pk}))
                .select_related('brand', 'category').prefetch_related('images', 'reviews')
                .order_by('-view_count')[: limit - len(ordered)]
            )
            ordered.extend(extra)

        return Response(_serialize_products(ordered, request))


class TrendingProducts(APIView):
    """GET /api/v1/analytics/trending-products/?days=7 — sản phẩm được xem nhiều nhất."""

    permission_classes = (AllowAny,)

    def get(self, request):
        days = min(max(int(request.query_params.get('days', 7) or 7), 1), 90)
        limit = min(int(request.query_params.get('limit', 8) or 8), 20)
        start = timezone.now() - timedelta(days=days)

        rows = list(
            ProductView.objects.filter(created_at__gte=start)
            .values('product_id')
            .annotate(recent_views=Count('id'))
            .order_by('-recent_views')[:limit * 2]
        )
        ids = [row['product_id'] for row in rows]
        products = {
            p.pk: p for p in Product.objects.filter(pk__in=ids, is_active=True)
            .select_related('brand', 'category').prefetch_related('images', 'reviews')
        }
        ordered, extra = [], []
        for row in rows:
            product = products.get(row['product_id'])
            if product:
                ordered.append(product)
                extra.append({'recent_views': row['recent_views']})
            if len(ordered) >= limit:
                break

        if not ordered:
            ordered = list(
                Product.objects.filter(is_active=True)
                .select_related('brand', 'category').prefetch_related('images', 'reviews')
                .order_by('-view_count')[:limit]
            )
            extra = [{'recent_views': 0} for _ in ordered]

        return Response(_serialize_products(ordered, request, extra))


class TrendingSearches(APIView):
    """GET /api/v1/analytics/trending-searches/?days=7 — từ khóa được tìm nhiều nhất."""

    permission_classes = (AllowAny,)

    def get(self, request):
        days = min(max(int(request.query_params.get('days', 7) or 7), 1), 90)
        limit = min(int(request.query_params.get('limit', 10) or 10), 20)
        start = timezone.now() - timedelta(days=days)

        rows = list(
            SearchLog.objects.filter(created_at__gte=start)
            .exclude(keyword='')
            .values('keyword')
            .annotate(searches=Count('id'))
            .order_by('-searches')[:limit]
        )
        if not rows:
            return Response([{'keyword': kw, 'searches': 0} for kw in TRENDING_FALLBACK])
        return Response(rows)


class LogSearch(APIView):
    """POST /api/v1/analytics/search-log/ — ghi nhận từ khóa tìm kiếm."""

    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = SearchLogSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data
        keyword = payload['keyword'].strip()
        if not keyword:
            return Response({'detail': 'Từ khóa rỗng.'}, status=status.HTTP_400_BAD_REQUEST)

        user_agent = (request.META.get('HTTP_USER_AGENT') or '')[:255]
        SearchLog.objects.create(
            keyword=keyword[:150],
            user=request.user if request.user.is_authenticated else None,
            session_key=_session_key(request, payload.get('session_key', '')),
            result_count=payload.get('result_count') or 0,
            device=_device(user_agent),
        )
        return Response({'detail': 'Đã ghi nhận'}, status=status.HTTP_201_CREATED)


def _format_bytes(size):
    if size >= 1024 ** 3:
        return f'{size / 1024 ** 3:.2f} GB'
    if size >= 1024 ** 2:
        return f'{size / 1024 ** 2:.1f} MB'
    return f'{size / 1024:.0f} KB'


def _database_size():
    if connection.vendor == 'sqlite':
        path = connection.settings_dict.get('NAME')
        total = 0
        for suffix in ('', '-wal', '-shm'):
            try:
                total += os.path.getsize(f'{path}{suffix}')
            except OSError:
                pass
        return total
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT pg_database_size(current_database())')
            return cursor.fetchone()[0]
    except Exception:
        return 0


class AdminAnalyticsOverview(APIView):
    """GET /api/v1/analytics/admin/overview/?days=14 — bảng phân tích hành vi cho admin."""

    permission_classes = (IsAdmin,)

    def get(self, request):
        days = min(max(int(request.query_params.get('days', 14) or 14), 1), 90)
        start = timezone.now() - timedelta(days=days - 1)
        start = start.replace(hour=0, minute=0, second=0, microsecond=0)

        views = ProductView.objects.filter(created_at__gte=start)
        searches = SearchLog.objects.filter(created_at__gte=start)
        orders = Order.objects.filter(created_at__gte=start)

        total_views = views.count()
        unique_sessions = views.aggregate(total=Count('session_key', distinct=True))['total'] or 0
        total_searches = searches.count()
        order_count = orders.count()
        revenue = orders.filter(status=Order.Status.DELIVERED).aggregate(
            total=Sum('total_price'))['total'] or 0
        conversion = round(order_count / unique_sessions * 100, 2) if unique_sessions else 0

        # Chuỗi theo ngày (điền đủ ngày trống)
        view_series = {
            row['date']: row['views'] for row in
            views.annotate(date=TruncDate('created_at')).values('date').annotate(views=Count('id'))
        }
        search_series = {
            row['date']: row['count'] for row in
            searches.annotate(date=TruncDate('created_at')).values('date').annotate(count=Count('id'))
        }
        order_series = {
            row['date']: row['count'] for row in
            orders.annotate(date=TruncDate('created_at')).values('date').annotate(count=Count('id'))
        }
        today = timezone.localdate()
        series = []
        for offset in range(days - 1, -1, -1):
            day = today - timedelta(days=offset)
            series.append({
                'date': str(day),
                'views': view_series.get(day, 0),
                'searches': search_series.get(day, 0),
                'orders': order_series.get(day, 0),
            })

        # Top sản phẩm được xem
        top_rows = list(
            views.values('product_id').annotate(count=Count('id')).order_by('-count')[:8]
        )
        products = {
            p.pk: p for p in Product.objects.filter(pk__in=[r['product_id'] for r in top_rows])
            .select_related('brand').prefetch_related('images')
        }
        top_products = []
        top_views = max([r['count'] for r in top_rows], default=1)
        for row in top_rows:
            product = products.get(row['product_id'])
            if not product:
                continue
            top_products.append({
                'id': product.pk,
                'name': product.name,
                'brand': product.brand.name if product.brand else '',
                'image': product.image_url,
                'views': row['count'],
                'share': round(row['count'] / top_views * 100, 1),
            })

        top_searches = list(
            searches.exclude(keyword='').values('keyword').annotate(count=Count('id'))
            .order_by('-count')[:10]
        )
        devices = list(views.exclude(device='').values('device').annotate(count=Count('id')).order_by('-count'))
        sources = list(views.values('source').annotate(count=Count('id')).order_by('-count'))

        size = _database_size()

        return Response({
            'period_days': days,
            'kpi': {
                'total_views': total_views,
                'unique_sessions': unique_sessions,
                'total_searches': total_searches,
                'orders': order_count,
                'revenue': float(revenue),
                'conversion_rate': conversion,
                'avg_views_per_session': round(total_views / unique_sessions, 1) if unique_sessions else 0,
            },
            'series': series,
            'top_products': top_products,
            'top_searches': top_searches,
            'devices': devices,
            'sources': sources,
            'database': {
                'size_bytes': size,
                'size_label': _format_bytes(size) if size else 'N/A',
                'total_views_all_time': ProductView.objects.count(),
                'total_searches_all_time': SearchLog.objects.count(),
            },
        })

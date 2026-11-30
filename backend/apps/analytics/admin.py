from django.contrib import admin

from .models import ProductView, SearchLog


@admin.register(ProductView)
class ProductViewAdmin(admin.ModelAdmin):
    list_display = ('product', 'user', 'source', 'device', 'created_at')
    list_filter = ('source', 'device')
    search_fields = ('product__name', 'user__email', 'session_key')
    date_hierarchy = 'created_at'
    raw_id_fields = ('product', 'user')


@admin.register(SearchLog)
class SearchLogAdmin(admin.ModelAdmin):
    list_display = ('keyword', 'user', 'result_count', 'device', 'created_at')
    list_filter = ('device',)
    search_fields = ('keyword', 'user__email')
    date_hierarchy = 'created_at'
    raw_id_fields = ('user',)

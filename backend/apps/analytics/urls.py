from django.urls import path

from .views import (
    AdminAnalyticsOverview,
    LogSearch,
    RecentlyViewedProducts,
    RelatedProducts,
    TrackProductView,
    TrendingProducts,
    TrendingSearches,
)

urlpatterns = [
    path('view/', TrackProductView.as_view(), name='analytics-view'),
    path('recently-viewed/', RecentlyViewedProducts.as_view(), name='analytics-recently-viewed'),
    path('related/<int:pk>/', RelatedProducts.as_view(), name='analytics-related'),
    path('trending-products/', TrendingProducts.as_view(), name='analytics-trending-products'),
    path('trending-searches/', TrendingSearches.as_view(), name='analytics-trending-searches'),
    path('search-log/', LogSearch.as_view(), name='analytics-search-log'),
    path('admin/overview/', AdminAnalyticsOverview.as_view(), name='analytics-admin-overview'),
]

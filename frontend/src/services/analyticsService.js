import api from './api'

/* ── Ghi nhận lượt xem sản phẩm ── */
export const trackView = (productId, source = 'direct', sessionKey = '') =>
  api.post('/analytics/view/', { product_id: productId, source, session_key: sessionKey })
    .then(r => r.data).catch(() => null)

/* ── Sản phẩm đã xem gần đây (theo phiên / người dùng) ── */
export const fetchRecentlyViewed = (sessionKey = '', limit = 8) =>
  api.get('/analytics/recently-viewed/', { params: { session_key: sessionKey, limit } })
    .then(r => r.data).catch(() => [])

/* ── Sản phẩm liên quan (gợi ý theo hành vi đồng xem) ── */
export const fetchRelated = (productId, limit = 8) =>
  api.get(`/analytics/related/${productId}/`, { params: { limit } })
    .then(r => r.data).catch(() => [])

/* ── Sản phẩm thịnh hành ── */
export const fetchTrendingProducts = (days = 7, limit = 8) =>
  api.get('/analytics/trending-products/', { params: { days, limit } })
    .then(r => r.data).catch(() => [])

/* ── Từ khoá tìm kiếm thịnh hành ── */
export const fetchTrendingSearches = (days = 7, limit = 10) =>
  api.get('/analytics/trending-searches/', { params: { days, limit } })
    .then(r => r.data).catch(() => [])

/* ── Ghi nhận lượt tìm kiếm ── */
export const logSearch = (keyword, sessionKey = '', resultCount = 0) =>
  api.post('/analytics/search-log/', { keyword, session_key: sessionKey, result_count: resultCount })
    .then(r => r.data).catch(() => null)

/* ── Tổng quan phân tích (admin) ── */
export const fetchAnalyticsOverview = (days = 14) =>
  api.get('/analytics/admin/overview/', { params: { days } }).then(r => r.data)

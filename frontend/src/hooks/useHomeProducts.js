import { useState, useEffect } from 'react'
import { fetchProducts, fetchBrands } from '../services/productService'
import { fetchTrendingProducts } from '../services/analyticsService'

const unwrap = (r) => (Array.isArray(r) ? r : r?.results ?? [])

/**
 * Gom dữ liệu cho trang chủ từ API thật:
 *  - featured: sản phẩm cao cấp (giá cao) cho khối "Nổi bật"
 *  - newest:   sản phẩm mới nhất
 *  - hot:      sản phẩm thịnh hành (theo lượt xem 7 ngày, fallback tổng lượt xem)
 *  - brands:   danh sách hãng để làm tab lọc
 */
export function useHomeProducts() {
  const [featured, setFeatured] = useState([])
  const [newest, setNewest]     = useState([])
  const [hot, setHot]           = useState([])
  const [brands, setBrands]     = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const [feat, nw, trending, bs] = await Promise.all([
        fetchProducts({ ordering: '-price', page_size: 24 }).catch(() => null),
        fetchProducts({ ordering: '-created_at', page_size: 12 }).catch(() => null),
        fetchTrendingProducts(7, 8).catch(() => []),
        fetchBrands().catch(() => []),
      ])
      if (!alive) return
      setFeatured(unwrap(feat))
      setNewest(unwrap(nw))
      setHot(unwrap(trending))
      setBrands(unwrap(bs))
      setLoading(false)
    })()
    return () => { alive = false }
  }, [])

  return { featured, newest, hot, brands, loading }
}

export default useHomeProducts

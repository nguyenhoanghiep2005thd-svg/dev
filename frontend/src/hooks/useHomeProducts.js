import { useState, useEffect } from 'react'
import { fetchProducts, fetchBrands } from '../services/productService'
import { fetchTrendingProducts } from '../services/analyticsService'
import {
  products as mockProducts,
  brands as mockBrands,
  featuredProducts as mockFeatured,
  newProducts as mockNewest,
  hotProducts as mockHot,
} from '../data/mockData'

const unwrap = (r) => (Array.isArray(r) ? r : r?.results ?? [])

/**
 * Gom dữ liệu cho trang chủ từ API thật (fallback sang mockData nếu backend chưa chạy):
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
        fetchProducts({ ordering: '-price', page_size: 40 }).catch(() => null),
        fetchProducts({ ordering: '-created_at', page_size: 20 }).catch(() => null),
        fetchTrendingProducts(7, 8).catch(() => []),
        fetchBrands().catch(() => []),
      ])
      if (!alive) return
      const featList = unwrap(feat)
      const nwList = unwrap(nw)
      const hotList = unwrap(trending)
      const brandList = unwrap(bs)

      const fallbackFeatured = [
        ...mockFeatured,
        ...mockProducts.filter((p) => !mockFeatured.some((f) => f.id === p.id)),
      ].slice(0, 20)
      const fallbackNewest = [
        ...mockNewest,
        ...mockProducts.filter((p) => !mockNewest.some((n) => n.id === p.id)),
      ].slice(0, 20)

      setFeatured(featList.length ? featList : fallbackFeatured)
      setNewest(nwList.length ? nwList : fallbackNewest)
      setHot(hotList.length ? hotList : (mockHot.length ? mockHot : mockProducts))
      setBrands(brandList.length ? brandList : mockBrands)
      setLoading(false)
    })()
    return () => { alive = false }
  }, [])

  return { featured, newest, hot, brands, loading }
}

export default useHomeProducts

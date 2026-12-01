import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import SectionHeader from './SectionHeader'
import ProductGrid from './ProductGrid'
import HomePagination from './HomePagination'

const PER_PAGE = 10
const MAX_ITEMS = 20

export default function NewProducts({ products = [], loading = false }) {
  const [page, setPage] = useState(1)
  const list = products.slice(0, MAX_ITEMS)
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paged = list.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Sản phẩm mới"
          subtitle="Những mẫu điện thoại vừa ra mắt"
          viewAllTo="/products?ordering=-created_at"
          accentColor="bg-green-500"
        />

        {/* Highlight strip */}
        <div className="flex items-center gap-2 mb-6 p-3 bg-green-50 rounded-xl border border-green-100">
          <Sparkles className="w-4 h-4 text-green-600 flex-shrink-0" />
          <p className="text-sm text-green-700 font-medium">
            Cập nhật liên tục — mẫu mới nhất từ Apple, Samsung, Xiaomi, OPPO, Vivo & Realme
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: PER_PAGE }).map((_, i) => (
              <div key={i} className="card h-72 animate-pulse bg-gray-100" />
            ))}
          </div>
        ) : (
          <>
            <ProductGrid products={paged} cols={5} />
            <HomePagination
              current={safePage}
              total={totalPages}
              totalItems={list.length}
              onChange={setPage}
            />
          </>
        )}

        <div className="mt-6 text-center sm:hidden">
          <Link to="/products" className="btn-outline px-8 py-3 text-sm">
            Xem tất cả sản phẩm mới
          </Link>
        </div>
      </div>
    </section>
  )
}

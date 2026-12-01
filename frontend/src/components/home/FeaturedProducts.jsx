import { useState } from 'react'
import { Link } from 'react-router-dom'
import SectionHeader from './SectionHeader'
import ProductGrid from './ProductGrid'
import HomePagination from './HomePagination'

const PER_PAGE = 10
const MAX_ITEMS = 20

export default function FeaturedProducts({ products = [], brands = [], loading = false }) {
  const [activeTab, setActiveTab] = useState('all')
  const [page, setPage] = useState(1)

  const tabs = [{ slug: 'all', name: 'Tất cả' }, ...brands]

  const filtered = (activeTab === 'all'
    ? products
    : products.filter((p) => p.brand_name === activeTab)
  ).slice(0, MAX_ITEMS)

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paged = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const handleTabChange = (tabValue) => {
    setActiveTab(tabValue)
    setPage(1)
  }

  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Sản phẩm nổi bật"
          subtitle="Những mẫu flagship được yêu thích nhất"
          viewAllTo="/products?ordering=-price"
        />

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6 scrollbar-hide">
          {tabs.map((tab) => {
            const key = tab.slug ?? tab.name
            const value = tab.slug === 'all' ? 'all' : tab.name
            return (
              <button
                key={key}
                onClick={() => handleTabChange(value)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeTab === value
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.name}
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: PER_PAGE }).map((_, i) => (
              <div key={i} className="card h-72 animate-pulse bg-gray-100" />
            ))}
          </div>
        ) : paged.length > 0 ? (
          <>
            <ProductGrid products={paged} cols={5} />
            <HomePagination
              current={safePage}
              total={totalPages}
              totalItems={filtered.length}
              onChange={setPage}
            />
          </>
        ) : (
          <div className="text-center py-12 text-gray-400">
            Không có sản phẩm nổi bật cho hãng này
          </div>
        )}

        {/* Mobile view all */}
        <div className="mt-6 text-center sm:hidden">
          <Link to="/products" className="btn-outline px-8 py-3 text-sm">
            Xem tất cả sản phẩm
          </Link>
        </div>
      </div>
    </section>
  )
}

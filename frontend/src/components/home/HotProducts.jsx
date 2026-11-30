import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame } from 'lucide-react'
import ProductCard from '../product/ProductCard'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function HotProducts({ products = [], loading = false }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? products : products.slice(0, 5)
  const hero = products[0]
  const maxViews = Math.max(...products.map((p) => p.view_count || 0), 1)
  const heroPct = hero ? Math.round(((hero.view_count || 0) / maxViews) * 100) : 0

  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1 h-6 bg-red-500 rounded-full" />
              <h2 className="section-title">
                <span className="flex items-center gap-2">
                  Xu hướng mua sắm
                  <Flame className="w-7 h-7 text-red-500 fill-red-400" />
                </span>
              </h2>
            </div>
            <p className="text-gray-500 text-sm ml-4">Sản phẩm được xem nhiều nhất 7 ngày qua</p>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-2 rounded-xl border border-red-100 text-xs font-medium">
            <Flame className="w-4 h-4" /> Cập nhật theo thời gian thực
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card h-80 animate-pulse bg-gray-100" />
            <div className="lg:col-span-2 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card h-64 animate-pulse bg-gray-100" />
              ))}
            </div>
          </div>
        ) : !hero ? (
          <div className="text-center py-12 text-gray-400">Chưa có dữ liệu xu hướng</div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* #1 hero */}
              <div className="lg:col-span-1 card overflow-hidden group hover:shadow-lg transition-shadow">
                <Link to={`/products/${hero.id}`} className="block">
                  <div className="relative bg-gradient-to-br from-primary-50 to-blue-50 aspect-square sm:aspect-[4/3] lg:aspect-square overflow-hidden">
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                      <span className="bg-yellow-400 text-yellow-900 text-xs font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1">
                        🏆 #1 XEM NHIỀU
                      </span>
                      {hero.discount_percent > 0 && (
                        <span className="badge-sale">-{hero.discount_percent}%</span>
                      )}
                    </div>
                    <img
                      src={hero.primary_image || `https://placehold.co/600x600/f5f5f5/999999?text=${encodeURIComponent(hero.name ?? 'SP')}`}
                      alt={hero.name}
                      onError={e => { e.target.src = `https://placehold.co/600x600/f5f5f5/999999?text=${encodeURIComponent(hero.name ?? 'SP')}` }}
                      className="w-full h-full object-contain p-8 group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-primary-600 font-semibold uppercase mb-1">{hero.brand_name}</p>
                    <h3 className="font-bold text-gray-900 text-base mb-2 group-hover:text-primary-600 transition-colors">
                      {hero.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="price-current text-xl">{formatPrice(hero.current_price)}</span>
                      {hero.sale_price && (
                        <span className="price-original">{formatPrice(hero.price)}</span>
                      )}
                    </div>
                    <div className="mt-3 bg-gray-100 rounded-full h-1.5">
                      <div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${heroPct}%` }} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      🔥 {(hero.view_count || 0).toLocaleString('vi-VN')} lượt xem
                    </p>
                  </div>
                </Link>
              </div>

              {/* Rest */}
              <div className="lg:col-span-2 grid grid-cols-2 gap-3">
                {visible.slice(1).map((product, idx) => (
                  <div key={product.id} className="relative">
                    <span className="absolute top-2 left-2 z-10 bg-gray-800/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                      #{idx + 2}
                    </span>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              {!showAll && products.length > 5 && (
                <button onClick={() => setShowAll(true)} className="btn-outline px-8 py-3 text-sm">
                  Xem thêm ({products.length - 5} sản phẩm)
                </button>
              )}
              <Link to="/products?ordering=-view_count" className="btn-primary px-8 py-3 text-sm">
                Xem tất cả sản phẩm thịnh hành
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

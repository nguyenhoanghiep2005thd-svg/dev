import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Search } from 'lucide-react'
import { fetchTrendingSearches } from '../../services/analyticsService'

export default function TrendingSearches() {
  const [keywords, setKeywords] = useState([])

  useEffect(() => {
    let alive = true
    fetchTrendingSearches(7, 12).then((data) => {
      if (alive) setKeywords(Array.isArray(data) ? data : [])
    })
    return () => { alive = false }
  }, [])

  if (!keywords.length) return null

  return (
    <section className="py-6 bg-white border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1.5 text-sm font-bold text-gray-800 flex-shrink-0">
            <TrendingUp className="w-4 h-4 text-primary-600" />
            Xu hướng tìm kiếm
          </span>
          <div className="flex flex-wrap gap-2">
            {keywords.map((k) => {
              const keyword = typeof k === 'string' ? k : k.keyword
              const count = typeof k === 'string' ? null : (k.searches ?? k.count)
              return (
                <Link
                  key={keyword}
                  to={`/products?search=${encodeURIComponent(keyword)}`}
                  className="group inline-flex items-center gap-1.5 bg-gray-50 hover:bg-primary-50
                             border border-gray-200 hover:border-primary-200 text-gray-600
                             hover:text-primary-700 text-xs font-medium px-3 py-1.5 rounded-full
                             transition-colors"
                >
                  <Search className="w-3 h-3 text-gray-400 group-hover:text-primary-500" />
                  {keyword}
                  {count != null && (
                    <span className="text-[10px] text-gray-400 group-hover:text-primary-400">
                      {count}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

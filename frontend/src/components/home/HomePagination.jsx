import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function HomePagination({ current, total, totalItems, onChange }) {
  if (total <= 1) return null

  return (
    <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, current - 1))}
          disabled={current <= 1}
          aria-label="Trang trước"
          className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200
                     text-gray-600 hover:border-primary-400 hover:text-primary-600
                     disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {Array.from({ length: total }, (_, idx) => idx + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onChange(page)}
            aria-current={page === current ? 'page' : undefined}
            className={`px-3.5 h-9 rounded-xl text-sm font-semibold border transition-all ${
              page === current
                ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                : 'border-gray-200 text-gray-700 hover:border-primary-400 hover:text-primary-600'
            }`}
          >
            Trang {page}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onChange(Math.min(total, current + 1))}
          disabled={current >= total}
          aria-label="Trang sau"
          className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200
                     text-gray-600 hover:border-primary-400 hover:text-primary-600
                     disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <span className="text-xs text-gray-500">
        Trang {current}/{total} • {totalItems} sản phẩm
      </span>
    </div>
  )
}

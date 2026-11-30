import { useEffect, useState, useCallback } from 'react'
import {
  Eye, Users, Search, ShoppingCart, TrendingUp, Database,
  Smartphone, Monitor, Tablet, Globe, DollarSign, RefreshCcw,
  Loader2, MousePointerClick, Percent,
} from 'lucide-react'
import { fetchAnalyticsOverview } from '../../services/analyticsService'

const fmt = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(n || 0))

const fmtCompact = (n) => {
  n = Number(n || 0)
  if (n >= 1e9) return (n / 1e9).toFixed(1) + ' tỷ'
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' tr'
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'k'
  return String(n)
}

const num = (n) => Number(n || 0).toLocaleString('vi-VN')

const SOURCE_LABEL = {
  direct: 'Truy cập trực tiếp', search: 'Tìm kiếm', category: 'Danh mục',
  home: 'Trang chủ', recommend: 'Gợi ý', other: 'Khác',
}
const DEVICE_ICON = { Mobile: Smartphone, Desktop: Monitor, Tablet: Tablet }
const DEVICE_COLOR = { Mobile: 'bg-blue-500', Desktop: 'bg-purple-500', Tablet: 'bg-amber-500' }

const RANGES = [
  { d: 7, label: '7 ngày' },
  { d: 14, label: '14 ngày' },
  { d: 30, label: '30 ngày' },
  { d: 90, label: '90 ngày' },
]

function KpiCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card p-5">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-extrabold text-gray-900 mt-3 leading-none">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function ViewsChart({ series }) {
  const max = Math.max(...series.map((d) => d.views), 1)
  return (
    <div>
      <div className="flex items-end gap-1 h-40 mt-2">
        {series.map((d) => (
          <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group">
            <div className="relative w-full flex justify-center">
              <div
                className="w-full max-w-[26px] bg-gradient-to-t from-primary-500 to-primary-300 rounded-t
                           group-hover:from-primary-600 group-hover:to-primary-400 transition-colors"
                style={{ height: `${Math.max((d.views / max) * 140, 3)}px` }}
                title={`${d.date}: ${num(d.views)} lượt xem · ${num(d.searches)} tìm kiếm · ${num(d.orders)} đơn`}
              />
            </div>
            <span className="text-[9px] text-gray-400 rotate-0">{d.date?.slice(5)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminAnalytics() {
  const [days, setDays]     = useState(14)
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  const load = useCallback(async (d) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchAnalyticsOverview(d)
      setData(res)
    } catch {
      setError('Không tải được dữ liệu phân tích.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load(days) }, [days, load])

  const kpi = data?.kpi
  const deviceTotal = (data?.devices || []).reduce((s, d) => s + d.count, 0) || 1
  const sourceTotal = (data?.sources || []).reduce((s, d) => s + d.count, 0) || 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Phân tích hành vi</h1>
          <p className="text-sm text-gray-500 mt-0.5">Lượt xem, tìm kiếm &amp; chuyển đổi của khách hàng</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-xl p-1">
            {RANGES.map((r) => (
              <button
                key={r.d}
                onClick={() => setDays(r.d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                  ${days === r.d ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={() => load(days)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600
                       px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
            <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="card p-4 border-l-4 border-red-400 text-sm text-red-600">{error}</div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse h-32" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={Eye}            label="Lượt xem sản phẩm" value={num(kpi.total_views)}
                     sub={`${num(kpi.avg_views_per_session)} xem/phiên`} color="bg-blue-100 text-blue-600" />
            <KpiCard icon={Users}          label="Phiên truy cập" value={num(kpi.unique_sessions)}
                     sub="khách duy nhất" color="bg-purple-100 text-purple-600" />
            <KpiCard icon={Search}         label="Lượt tìm kiếm" value={num(kpi.total_searches)}
                     sub={`${days} ngày gần nhất`} color="bg-amber-100 text-amber-600" />
            <KpiCard icon={ShoppingCart}   label="Đơn hàng" value={num(kpi.orders)}
                     sub={`Doanh thu ${fmtCompact(kpi.revenue)}`} color="bg-green-100 text-green-600" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard icon={Percent}        label="Tỷ lệ chuyển đổi" value={`${kpi.conversion_rate}%`}
                     sub="đơn / phiên" color="bg-rose-100 text-rose-600" />
            <KpiCard icon={DollarSign}     label="Doanh thu đã giao" value={fmtCompact(kpi.revenue)}
                     sub={fmt(kpi.revenue)} color="bg-emerald-100 text-emerald-600" />
            <KpiCard icon={Database}       label="Dung lượng CSDL" value={data.database.size_label}
                     sub={`${num(data.database.total_views_all_time)} lượt xem lưu trữ`} color="bg-slate-100 text-slate-600" />
            <KpiCard icon={MousePointerClick} label="Tổng lượt xem (all-time)" value={num(data.database.total_views_all_time)}
                     sub={`${num(data.database.total_searches_all_time)} tìm kiếm`} color="bg-indigo-100 text-indigo-600" />
          </div>

          {/* Chart */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-bold text-gray-900 text-sm">Lượt xem theo ngày</h2>
              <span className="text-xs text-gray-400">{data.period_days} ngày · cao nhất {num(Math.max(...data.series.map(s => s.views), 0))}</span>
            </div>
            <ViewsChart series={data.series} />
            <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'Lượt xem', val: num(data.series.reduce((s, d) => s + d.views, 0)), color: 'text-primary-600' },
                { label: 'Tìm kiếm', val: num(data.series.reduce((s, d) => s + d.searches, 0)), color: 'text-amber-600' },
                { label: 'Đơn hàng', val: num(data.series.reduce((s, d) => s + d.orders, 0)), color: 'text-green-600' },
              ].map((x) => (
                <div key={x.label}>
                  <p className={`font-bold text-lg ${x.color}`}>{x.val}</p>
                  <p className="text-xs text-gray-400">{x.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Top products + top searches */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card p-5">
              <h2 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-500" /> Sản phẩm xem nhiều nhất
              </h2>
              <div className="space-y-3">
                {data.top_products.length === 0 && <p className="text-sm text-gray-400">Chưa có dữ liệu</p>}
                {data.top_products.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <span className="w-5 text-xs font-bold text-gray-400">{i + 1}</span>
                    <img
                      src={p.image || `https://placehold.co/40x40/f5f5f5/999?text=SP`}
                      alt={p.name}
                      className="w-9 h-9 rounded-lg object-contain bg-gray-50 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <p className="text-sm text-gray-800 truncate">{p.name}</p>
                        <span className="text-xs font-semibold text-gray-600 flex-shrink-0">{num(p.views)}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1">
                        <div className="h-full bg-primary-500 rounded-full" style={{ width: `${p.share}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <Search className="w-4 h-4 text-amber-500" /> Từ khoá tìm kiếm hàng đầu
              </h2>
              <div className="space-y-2">
                {data.top_searches.length === 0 && <p className="text-sm text-gray-400">Chưa có dữ liệu</p>}
                {data.top_searches.map((s, i) => (
                  <div key={`${s.keyword}-${i}`} className="flex items-center justify-between gap-3
                                bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-sm text-gray-700 truncate">
                      <span className="text-xs font-bold text-gray-400 mr-2">{i + 1}</span>
                      {s.keyword}
                    </span>
                    <span className="text-xs font-semibold text-amber-600 flex-shrink-0">{num(s.count)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Devices + sources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card p-5">
              <h2 className="font-bold text-gray-900 text-sm mb-4">Thiết bị truy cập</h2>
              <div className="space-y-3">
                {data.devices.map((d) => {
                  const Icon = DEVICE_ICON[d.device] || Globe
                  const pct = Math.round((d.count / deviceTotal) * 100)
                  return (
                    <div key={d.device}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-2 text-gray-700">
                          <Icon className="w-4 h-4 text-gray-400" /> {d.device || 'Khác'}
                        </span>
                        <span className="font-semibold text-gray-600">{pct}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${DEVICE_COLOR[d.device] || 'bg-gray-400'}`}
                             style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
                {data.devices.length === 0 && <p className="text-sm text-gray-400">Chưa có dữ liệu</p>}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="font-bold text-gray-900 text-sm mb-4">Nguồn truy cập</h2>
              <div className="space-y-3">
                {data.sources.map((s) => {
                  const pct = Math.round((s.count / sourceTotal) * 100)
                  return (
                    <div key={s.source}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-700">{SOURCE_LABEL[s.source] || s.source}</span>
                        <span className="font-semibold text-gray-600">{pct}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
                {data.sources.length === 0 && <p className="text-sm text-gray-400">Chưa có dữ liệu</p>}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}

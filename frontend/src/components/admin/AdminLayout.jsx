import { useState, useEffect, useRef } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingCart, Users,
  Menu, X, ChevronRight, LogOut, Bell, Smartphone,
  Tag, BarChart2, Settings,
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import {
  adminFetchUnreadCount, adminFetchNotifications,
  adminMarkNotificationRead, adminMarkAllNotificationsRead,
} from '../../services/adminService'
import toast from 'react-hot-toast'

const NAV = [
  { to: '/admin',           label: 'Dashboard',      Icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Phân tích',       Icon: BarChart2 },
  { to: '/admin/products',  label: 'Sản phẩm',       Icon: Package },
  { to: '/admin/orders',    label: 'Đơn hàng',       Icon: ShoppingCart },
  { to: '/admin/users',     label: 'Người dùng',      Icon: Users },
]

function timeAgo(iso) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Vừa xong'
  if (m < 60) return `${m} phút trước`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} giờ trước`
  return `${Math.floor(h / 24)} ngày trước`
}

/* ── Bell: số đơn mới cần xác nhận + danh sách thông báo ── */
function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const wrapRef = useRef(null)

  const refreshCount = () => {
    adminFetchUnreadCount()
      .then((d) => setUnread(d?.count ?? 0))
      .catch(() => {})
  }

  useEffect(() => {
    refreshCount()
    const id = setInterval(refreshCount, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const openPanel = async () => {
    const next = !open
    setOpen(next)
    if (!next) return
    setLoading(true)
    try {
      const data = await adminFetchNotifications({ limit: 15 })
      setItems(Array.isArray(data) ? data : data?.results ?? [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const handleItemClick = async (n) => {
    if (!n.is_read) {
      try { await adminMarkNotificationRead(n.id) } catch { /* ignore */ }
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)))
      setUnread((u) => Math.max(0, u - 1))
    }
    setOpen(false)
    navigate(n.order_id ? '/admin/orders?status=pending' : '/admin/orders')
  }

  const handleReadAll = async () => {
    try { await adminMarkAllNotificationsRead() } catch { /* ignore */ }
    setItems((prev) => prev.map((x) => ({ ...x, is_read: true })))
    setUnread(0)
  }

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={openPanel}
        className="relative w-8 h-8 flex items-center justify-center rounded-lg
                   hover:bg-gray-100 transition-colors"
        title="Thông báo đơn hàng"
      >
        <Bell className="w-4.5 h-4.5 text-gray-500" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white
                           text-[10px] font-bold rounded-full flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl
                        border border-gray-100 z-50 overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-bold text-gray-900">Thông báo</p>
            {unread > 0 && (
              <button onClick={handleReadAll} className="text-xs font-semibold text-primary-600 hover:text-primary-700">
                Đọc tất cả
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <p className="px-4 py-6 text-center text-sm text-gray-400">Đang tải...</p>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-gray-400">Không có thông báo</p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-50 last:border-0
                              hover:bg-gray-50 transition-colors flex gap-2.5
                              ${n.is_read ? '' : 'bg-primary-50/40'}`}
                >
                  <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${n.is_read ? 'bg-gray-300' : 'bg-primary-500'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-gray-900 truncate">{n.title}</span>
                    <span className="block text-[11px] text-gray-500 line-clamp-2 mt-0.5">{n.message}</span>
                    <span className="block text-[10px] text-gray-400 mt-1">{timeAgo(n.created_at)}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate  = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    toast.success('Đã đăng xuất')
    navigate('/')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-800">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Smartphone className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">PhoneStore</p>
          <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to} to={to} end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
               transition-all duration-150
               ${isActive
                 ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50'
                 : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
            }
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="px-3 py-4 border-t border-gray-800 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="w-8 h-8 bg-primary-700 rounded-full flex items-center justify-center
                          text-white font-bold text-sm flex-shrink-0">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user?.full_name}</p>
            <p className="text-[10px] text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm
                     text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Đăng xuất
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex lg:flex-col w-56 bg-gray-900 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* ── Mobile Sidebar ── */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-60 bg-gray-900 lg:hidden flex flex-col
                            animate-fade-in">
            <SidebarContent />
          </aside>
        </>
      )}

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 h-14 flex items-center
                           justify-between flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg
                         hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <NavLink
              to="/"
              className="text-xs text-gray-500 hover:text-primary-600 flex items-center gap-1"
            >
              ← Về website
            </NavLink>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center
                            text-white font-bold text-xs">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

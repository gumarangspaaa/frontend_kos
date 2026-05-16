import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  LayoutDashboard, ClipboardList, Home, BedDouble,
  Landmark, BarChart3, LogOut, ChevronLeft, ChevronRight,
  Bell, Settings, Lock, ChevronDown, User, ExternalLink,
} from 'lucide-react'
import ThemeToggle from '../ui/ThemeToggle'
import Logo from '../ui/Logo'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'
import api from '../../lib/axiosConfig'

const menuItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/admin/dashboard' },
  { label: 'Sewaan Masuk', icon: ClipboardList, to: '/admin/orders' },
  { label: 'Kelola Kos', icon: Home, to: '/admin/kos' },
  { label: 'Kelola Kamar', icon: BedDouble, to: '/admin/rooms' },
  { label: 'Rekening Bank', icon: Landmark, to: '/admin/bank-accounts' },
  { label: 'Laporan', icon: BarChart3, to: '/admin/reports' },
]

/** Hook polling notifikasi admin */
function useAdminPendingWatcher() {
  const prevCount = useRef(null)

  const { data: pendingOrders, refetch } = useQuery({
    queryKey: ['admin-pending-notif'],
    queryFn: () =>
      api.get('/admin/orders', { params: { status: 'payment_uploaded', per_page: 5 } })
        .then((r) => r.data),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
    staleTime: 0,
  })

  const pendingCount = pendingOrders?.meta?.total ?? 0
  const pendingItems = pendingOrders?.data ?? []

  useEffect(() => {
    if (pendingCount === undefined || pendingCount === null) return
    if (prevCount.current !== null && pendingCount > prevCount.current) {
      const newCount = pendingCount - prevCount.current
      toast(`🔔 ${newCount} bukti transfer baru menunggu verifikasi`, {
        duration: 5000,
        style: { background: '#1e40af', color: '#fff', borderRadius: '12px', fontWeight: '500' },
      })
    }
    prevCount.current = pendingCount
  }, [pendingCount])

  return { pendingCount, pendingItems, refetch }
}

/** Dropdown notifikasi */
function NotificationDropdown({ pendingCount, pendingItems }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        title="Notifikasi"
      >
        <Bell size={20} className="text-gray-500 dark:text-gray-400" />
        {pendingCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 leading-none">
            {pendingCount > 99 ? '99+' : pendingCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">Notifikasi</h3>
            {pendingCount > 0 && (
              <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold px-2 py-0.5 rounded-full">
                {pendingCount} menunggu
              </span>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto">
            {pendingCount === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell size={28} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">Tidak ada notifikasi baru</p>
              </div>
            ) : (
              <>
                {pendingItems.map((order) => (
                  <button
                    key={order.id}
                    onClick={() => { navigate(`/admin/orders/${order.booking_code}`); setOpen(false) }}
                    className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left border-b border-gray-50 dark:border-gray-800 last:border-0"
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bell size={14} className="text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        Bukti transfer #{order.booking_code}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {order.room?.name ?? 'Kamar'} · Menunggu verifikasi
                      </p>
                    </div>
                    <ExternalLink size={13} className="text-gray-400 flex-shrink-0 mt-1" />
                  </button>
                ))}
                {pendingCount > 5 && (
                  <p className="text-center text-xs text-gray-400 dark:text-gray-500 py-2">
                    +{pendingCount - 5} notifikasi lainnya
                  </p>
                )}
              </>
            )}
          </div>

          <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={() => { navigate('/admin/orders?status=payment_uploaded'); setOpen(false) }}
              className="w-full text-center text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-medium py-1"
            >
              Lihat semua pesanan menunggu
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Dropdown profil admin */
function AdminProfileDropdown({ user }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    setOpen(false)
    await logout()
    toast.success('Berhasil keluar')
    navigate('/login')
  }

  const initial = user?.name?.[0]?.toUpperCase() || 'A'
  const avatarUrl = user?.avatar_url || user?.avatar

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={user?.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500/30" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold ring-2 ring-emerald-500/30">
            {initial}
          </div>
        )}
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block max-w-[120px] truncate">
          {user?.name}
        </span>
        <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl py-1 z-50">
          {/* Info user */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user?.name} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center text-base font-bold">
                  {initial}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                <span className="text-[10px] font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded mt-0.5 inline-block">Admin</span>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <Link
              to="/admin/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <User size={15} className="text-gray-400" /> Pengaturan Profil
            </Link>
            <Link
              to="/admin/change-password"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Lock size={15} className="text-gray-400" /> Ganti Password
            </Link>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-1">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut size={15} /> Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Sidebar({ collapsed, setCollapsed, pendingCount }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Berhasil keluar')
    navigate('/login')
  }

  return (
    <aside className={`flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      {/* Logo */}
      <div className={`flex items-center h-16 border-b border-gray-200 dark:border-gray-700 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Logo className="w-7 h-7" />
            <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">KosKita</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {menuItems.map(({ label, icon: Icon, to }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group relative ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-r-2 border-emerald-600'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
              }`
            }
          >
            <div className="relative flex-shrink-0">
              <Icon size={18} />
              {label === 'Sewaan Masuk' && pendingCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-0.5 leading-none">
                  {pendingCount > 99 ? '99+' : pendingCount}
                </span>
              )}
            </div>
            {!collapsed && (
              <span className="flex-1 flex items-center justify-between">
                {label}
                {label === 'Sewaan Masuk' && pendingCount > 0 && (
                  <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold px-1.5 py-0.5 rounded-full">
                    {pendingCount}
                  </span>
                )}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User info + Logout */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-700">
        {!collapsed && user && (
          <Link to="/admin/profile" className="flex items-center gap-2 px-3 py-2 mb-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group">
            {user.avatar_url || user.avatar ? (
              <img src={user.avatar_url || user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                {user.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Admin · Klik untuk profil</p>
            </div>
          </Link>
        )}
        <button onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors ${collapsed ? 'justify-center' : ''}`}>
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </aside>
  )
}

export default function AdminLayout({ children, title = 'Dashboard' }) {
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useAuthStore()
  const { pendingCount, pendingItems } = useAdminPendingWatcher()

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} pendingCount={pendingCount} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Admin</span>
            <span>/</span>
            <span className="text-gray-900 dark:text-gray-100 font-medium">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationDropdown pendingCount={pendingCount} pendingItems={pendingItems} />
            <ThemeToggle />
            {user && <AdminProfileDropdown user={user} />}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

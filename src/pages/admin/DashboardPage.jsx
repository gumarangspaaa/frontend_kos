import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Home, Clock, TrendingUp, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import AdminLayout from '../../components/layout/AdminLayout'
import StatCard from '../../components/ui/StatCard'
import StatusBadge from '../../components/ui/StatusBadge'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatRupiahShort } from '../../lib/utils'

const PIE_COLORS = {
  waiting_payment: '#f59e0b',
  payment_uploaded: '#3b82f6',
  active: '#10b981',
  completed: '#6b7280',
  cancelled: '#ef4444',
  payment_rejected: '#dc2626',
}

export default function AdminDashboard() {
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/dashboard/stats').then((r) => r.data),
    refetchInterval: 30000,
  })

  const pieData = data?.status_distribution
    ? Object.entries(data.status_distribution).map(([status, count]) => ({
        name: status,
        value: Number(count),
        fill: PIE_COLORS[status] || '#gray',
      }))
    : []

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Home} label="Sewaan Aktif" color="emerald"
            value={isLoading ? '...' : data?.stats?.activeBookings ?? 0}
          />
          <StatCard
            icon={Clock} label="Menunggu Verifikasi" color="yellow"
            value={isLoading ? '...' : data?.stats?.pendingPayments ?? 0}
            onClick={() => navigate('/admin/orders?status=payment_uploaded')}
          />
          <StatCard
            icon={TrendingUp} label="Pendapatan Bulan Ini" color="blue"
            value={isLoading ? '...' : formatRupiah(data?.stats?.monthlyIncome ?? 0)}
          />
          <StatCard
            icon={Users} label="Total Penyewa" color="purple"
            value={isLoading ? '...' : data?.stats?.totalUsers ?? 0}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Revenue chart */}
          <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Pendapatan 6 Bulan Terakhir</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.revenue_chart || []}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatRupiahShort} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatRupiah(val)} />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Distribusi Status</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip formatter={(val, name) => [val, name]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Belum ada data</div>
            )}
          </div>
        </div>

        {/* Recent Bookings + Low Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Recent */}
          <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Sewaan Terbaru</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-left">
                    <th className="pb-2 font-medium text-gray-500 dark:text-gray-400">Kode</th>
                    <th className="pb-2 font-medium text-gray-500 dark:text-gray-400">Penyewa</th>
                    <th className="pb-2 font-medium text-gray-500 dark:text-gray-400 hidden sm:table-cell">Total</th>
                    <th className="pb-2 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="pb-2 font-medium text-gray-500 dark:text-gray-400">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recent_bookings || []).map((b) => (
                    <tr key={b.booking_code}
                      className={`border-b border-gray-50 dark:border-gray-800 ${b.status === 'payment_uploaded' ? 'bg-yellow-50 dark:bg-yellow-900/10' : ''}`}>
                      <td className="py-2 font-mono text-xs text-gray-600 dark:text-gray-400">{b.booking_code}</td>
                      <td className="py-2 text-gray-900 dark:text-gray-100 truncate max-w-24">{b.user?.name}</td>
                      <td className="py-2 text-emerald-600 dark:text-emerald-400 hidden sm:table-cell">{formatRupiah(b.total_price)}</td>
                      <td className="py-2"><StatusBadge status={b.status} /></td>
                      <td className="py-2">
                        <button onClick={() => navigate(`/admin/orders/${b.booking_code}`)}
                          className={`text-xs px-2 py-1 rounded-lg font-medium ${b.status === 'payment_uploaded' ? 'bg-yellow-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                          {b.status === 'payment_uploaded' ? 'Verifikasi' : 'Detail'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!data?.recent_bookings || data.recent_bookings.length === 0) && (
                    <tr><td colSpan={5} className="py-8 text-center text-gray-400 text-sm">Belum ada sewaan</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low stock */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">⚠️ Kamar Perlu Perhatian</h2>
            {data?.low_stock_rooms?.length > 0 ? (
              <div className="space-y-3">
                {data.low_stock_rooms.map((room) => (
                  <div key={room.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-gray-100">{room.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{room.kos?.name}</p>
                    </div>
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 px-2 py-1 rounded-full">
                      Stok: {room.stock}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                <span className="text-emerald-600 text-xl">✅</span>
                <p className="text-sm text-emerald-700 dark:text-emerald-400">Semua kamar tersedia</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Download, Calendar as CalIcon } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatRupiahShort } from '../../lib/utils'

export default function AdminReportsPage() {
  const [period, setPeriod] = useState(new Date().getFullYear().toString())
  const [kosId, setKosId] = useState('')

  const { data: kosList } = useQuery({
    queryKey: ['admin-kos-list-all'],
    queryFn: () => api.get('/admin/kos', { params: { per_page: 100 } }).then((r) => r.data.data),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-report', period, kosId],
    queryFn: () => api.get('/admin/reports', { params: { period, kos_id: kosId || undefined } }).then((r) => r.data.data),
  })

  const exportCSV = () => {
    if (!data?.income_data) return
    let csv = 'Bulan,Pendapatan,Okupansi Kamar,Total Penyewa\n'
    data.income_data.forEach((row, i) => {
      const occ = data.occupancy_data[i]?.occupancy_rate || 0
      const users = data.occupancy_data[i]?.total_tenants || 0
      csv += `${row.month},${row.revenue},${occ}%,${users}\n`
    })
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Laporan_KosKita_${period}.csv`
    a.click()
  }

  return (
    <AdminLayout title="Laporan">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex gap-3 items-center flex-wrap">
            <select value={period} onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500">
              {[0, 1, 2, 3, 4].map(y => {
                const year = new Date().getFullYear() - y
                return <option key={year} value={year}>Tahun {year}</option>
              })}
            </select>
            <select value={kosId} onChange={(e) => setKosId(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500">
              <option value="">Semua Kos</option>
              {kosList?.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
          </div>
          <button onClick={exportCSV} disabled={!data}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Download size={16} /> Export CSV
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Pendapatan ({period})</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {isLoading ? '...' : formatRupiah(data?.summary?.total_revenue || 0)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <p className="text-sm text-gray-500 dark:text-gray-400">Rata-rata Okupansi</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {isLoading ? '...' : `${data?.summary?.avg_occupancy || 0}%`}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Penyewa Aktif</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
              {isLoading ? '...' : data?.summary?.total_tenants || 0}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
              <CalIcon size={18} className="text-emerald-600" /> Pendapatan per Bulan
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.income_data || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={formatRupiahShort} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatRupiah(val)} />
                  <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Occupancy Chart */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
              <CalIcon size={18} className="text-blue-600" /> Tingkat Okupansi (%)
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.occupancy_data || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(val) => `${val}%`} domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => `${val}%`} />
                  <Bar dataKey="occupancy_rate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

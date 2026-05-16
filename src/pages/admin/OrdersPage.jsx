import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, RotateCcw } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import StatusBadge from '../../components/ui/StatusBadge'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatDate } from '../../lib/utils'
import { useDebounce } from 'use-debounce'

const STATUSES = ['', 'waiting_payment', 'payment_uploaded', 'active', 'completed', 'cancelled']
const STATUS_LABELS = { '': 'Semua', waiting_payment: 'Menunggu Bayar', payment_uploaded: 'Menunggu Verifikasi', active: 'Aktif', completed: 'Selesai', cancelled: 'Dibatalkan' }

export default function AdminOrdersPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(searchParams.get('status') || '')
  const [startFrom, setStartFrom] = useState('')
  const [startTo, setStartTo] = useState('')
  const [page, setPage] = useState(1)
  const [debouncedSearch] = useDebounce(search, 300)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', debouncedSearch, status, startFrom, startTo, page],
    queryFn: () => api.get('/admin/orders', {
      params: { search: debouncedSearch || undefined, status: status || undefined, start_date_from: startFrom || undefined, start_date_to: startTo || undefined, page },
    }).then((r) => r.data),
    refetchInterval: 15000,      // polling tiap 15 detik
    refetchOnWindowFocus: true,  // refresh saat tab admin aktif kembali
  })

  const reset = () => { setSearch(''); setStatus(''); setStartFrom(''); setStartTo(''); setPage(1) }

  return (
    <AdminLayout title="Sewaan Masuk">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Sewaan Masuk</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Menampilkan {data?.meta?.total ?? '...'} sewaan</p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3 items-end">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Kode atau nama penyewa..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none">
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          <input type="date" value={startFrom} onChange={(e) => setStartFrom(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none" />
          <input type="date" value={startTo} onChange={(e) => setStartTo(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none" />
          <button onClick={reset} className="flex items-center gap-1 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['No', 'Kode', 'Penyewa', 'Kos & Kamar', 'Mulai Sewa', 'Durasi', 'Total', 'Status', 'Aksi'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                      {Array.from({ length: 9 }).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></td>)}
                    </tr>
                  ))
                ) : data?.data?.length === 0 ? (
                  <tr><td colSpan={9} className="px-4 py-12 text-center text-gray-400">Tidak ada data</td></tr>
                ) : data?.data?.map((b, i) => (
                  <tr key={b.id} className={`border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 ${b.status === 'payment_uploaded' ? 'bg-yellow-50 dark:bg-yellow-900/10' : ''}`}>
                    <td className="px-4 py-3 text-gray-500">{(page - 1) * 15 + i + 1}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">{b.booking_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{b.user?.name}</p>
                      <p className="text-xs text-gray-400">{b.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900 dark:text-gray-100">{b.kos?.name}</p>
                      <p className="text-xs text-gray-400">{b.room?.name}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(b.start_date)}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{b.duration_months} bln</td>
                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-medium">{formatRupiah(b.total_price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">
                      <button onClick={() => navigate(`/admin/orders/${b.booking_code}`)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium ${b.status === 'payment_uploaded' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'}`}>
                        {b.status === 'payment_uploaded' ? 'Verifikasi' : 'Detail'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data?.meta?.last_page > 1 && (
            <div className="p-4 flex justify-center gap-2 border-t border-gray-100 dark:border-gray-800">
              {Array.from({ length: data.meta.last_page }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm ${p === page ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}

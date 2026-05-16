import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MapPin, Calendar, Clock, Upload, X, Eye } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import StatusBadge from '../../components/ui/StatusBadge'
import ConfirmModal from '../../components/ui/ConfirmModal'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatDate } from '../../lib/utils'
import toast from 'react-hot-toast'

const TABS = [
  { label: 'Semua', value: '' },
  { label: 'Menunggu Bayar', value: 'waiting_payment' },
  { label: 'Menunggu Verifikasi', value: 'payment_uploaded' },
  { label: 'Aktif', value: 'active' },
  { label: 'Selesai', value: 'completed' },
  { label: 'Dibatalkan', value: 'cancelled' },
]

function CountdownTimer({ createdAt }) {
  const [timeLeft, setTimeLeft] = useState('')
  const [canCancel, setCanCancel] = useState(true)

  useEffect(() => {
    const update = () => {
      const created = new Date(createdAt)
      const deadline = new Date(created.getTime() + 60 * 60 * 1000)
      const now = new Date()
      const diff = deadline - now

      if (diff <= 0) {
        setCanCancel(false)
        setTimeLeft('')
        return
      }

      const mins = Math.floor(diff / 60000)
      const secs = Math.floor((diff % 60000) / 1000)
      setTimeLeft(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`)
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [createdAt])

  return { timeLeft, canCancel }
}

function OrderCard({ booking, onCancel }) {
  const navigate = useNavigate()
  const { timeLeft, canCancel } = CountdownTimer({ createdAt: booking.created_at })
  const [showConfirm, setShowConfirm] = useState(false)
  const queryClient = useQueryClient()

  const cancelMutation = useMutation({
    mutationFn: () => api.delete(`/bookings/${booking.booking_code}/cancel`),
    onSuccess: () => {
      toast.success('Sewaan berhasil dibatalkan')
      queryClient.invalidateQueries(['bookings'])
      setShowConfirm(false)
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Gagal membatalkan sewaan')
    },
  })

  const daysLeft = booking.end_date
    ? Math.max(0, Math.ceil((new Date(booking.end_date) - new Date()) / (1000 * 60 * 60 * 24)))
    : 0

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
      <div className="flex gap-4">
        {/* Thumbnail */}
        <img
          src={booking.kos?.thumbnail || `https://picsum.photos/seed/${booking.id}/200/200`}
          alt={booking.kos?.name}
          className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
        />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 mb-0.5">#{booking.booking_code}</p>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{booking.kos?.name}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">{booking.room?.name} • {booking.room?.type?.charAt(0).toUpperCase() + booking.room?.type?.slice(1)}</p>
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
            <MapPin size={11} /> {booking.kos?.city}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            <Calendar size={11} />
            {formatDate(booking.start_date)} — {formatDate(booking.end_date)}
            <span className="ml-1">({booking.duration_months} bulan)</span>
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <p className="font-bold text-emerald-600 dark:text-emerald-400 text-lg">{formatRupiah(booking.total_price)}</p>
          <StatusBadge status={booking.status} />

          {/* Actions */}
          <div className="flex flex-col items-end gap-1 mt-1">
            {booking.status === 'waiting_payment' && (
              <>
                <button onClick={() => navigate(`/dashboard/orders/${booking.booking_code}/upload-payment`)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1">
                  <Upload size={12} /> Upload Bukti
                </button>
                {canCancel ? (
                  <>
                    <button onClick={() => setShowConfirm(true)}
                      className="px-3 py-1.5 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 text-xs font-medium rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-1">
                      <X size={12} /> Batalkan
                    </button>
                    {timeLeft && (
                      <p className="text-xs text-orange-500 dark:text-orange-400 flex items-center gap-1">
                        <Clock size={11} /> Bisa batal: {timeLeft}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-gray-400">Batas pembatalan telah lewat</p>
                )}
              </>
            )}

            {booking.status === 'payment_uploaded' && (
              <p className="text-xs text-blue-500 dark:text-blue-400">Menunggu verifikasi admin</p>
            )}

            {booking.status === 'payment_rejected' && (
              <>
                <button onClick={() => navigate(`/dashboard/orders/${booking.booking_code}/upload-payment`)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors">
                  Upload Ulang
                </button>
                {booking.payment?.rejection_reason && (
                  <p className="text-xs text-red-500 max-w-40 text-right">{booking.payment.rejection_reason}</p>
                )}
              </>
            )}

            {booking.status === 'active' && (
              <>
                <button onClick={() => navigate(`/dashboard/orders/${booking.booking_code}`)}
                  className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-1">
                  <Eye size={12} /> Detail
                </button>
                <p className="text-xs text-emerald-500">Sisa {daysLeft} hari</p>
              </>
            )}

            {booking.status === 'completed' && (
              <div className="flex flex-col gap-1">
                <button onClick={() => navigate(`/dashboard/orders/${booking.booking_code}`)}
                  className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-1">
                  <Eye size={12} /> Detail
                </button>
                {!booking.has_review && (
                  <button className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium rounded-lg">
                    Beri Ulasan
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => cancelMutation.mutate()}
        isLoading={cancelMutation.isPending}
        title="Batalkan Sewaan?"
        message="Sewaan yang dibatalkan tidak dapat dipulihkan. Apakah Anda yakin?"
        confirmText="Ya, Batalkan"
        confirmColor="red"
      />
    </div>
  )
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', activeTab, page],
    queryFn: () => api.get('/bookings', { params: { status: activeTab || undefined, page } }).then((r) => r.data),
    refetchInterval: 10000,       // polling tiap 10 detik
    refetchOnWindowFocus: true,   // refresh saat tab aktif kembali
  })

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Sewaan Saya</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{data?.meta?.total ?? '...'} total sewaan</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-2 mb-6 border-b border-gray-200 dark:border-gray-700">
          {TABS.map((tab) => (
            <button key={tab.value} onClick={() => { setActiveTab(tab.value); setPage(1) }}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.value
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 h-28 animate-pulse" />
            ))}
          </div>
        ) : data?.data?.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">📋</p>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Belum ada sewaan</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Mulai cari kos dan buat pemesanan pertamamu!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data?.data?.map((booking) => <OrderCard key={booking.id} booking={booking} />)}
          </div>
        )}

        {/* Pagination */}
        {data?.meta?.last_page > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: data.meta.last_page }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  p === page ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                }`}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

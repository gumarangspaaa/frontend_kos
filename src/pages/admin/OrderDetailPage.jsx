import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, CheckCircle, XCircle, Eye } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import StatusBadge from '../../components/ui/StatusBadge'
import ConfirmModal from '../../components/ui/ConfirmModal'
import RejectModal from '../../components/ui/RejectModal'
import ImagePreviewModal from '../../components/ui/ImagePreviewModal'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatDate } from '../../lib/utils'
import toast from 'react-hot-toast'

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 text-right max-w-xs">{value}</span>
    </div>
  )
}

export default function AdminOrderDetailPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showConfirm, setShowConfirm] = useState(false)
  const [showReject, setShowReject] = useState(false)
  const [previewImg, setPreviewImg] = useState(null)

  const { data: booking, isLoading } = useQuery({
    queryKey: ['admin-order', code],
    queryFn: () => api.get(`/admin/orders/${code}`).then((r) => r.data.data),
  })

  const confirmMutation = useMutation({
    mutationFn: () => api.patch(`/admin/orders/${code}/confirm-payment`),
    onSuccess: () => {
      toast.success('Pembayaran dikonfirmasi!')
      queryClient.invalidateQueries(['admin-order', code])
      queryClient.invalidateQueries(['admin-orders'])
      setShowConfirm(false)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal konfirmasi'),
  })

  const rejectMutation = useMutation({
    mutationFn: (reason) => api.patch(`/admin/orders/${code}/reject-payment`, { rejection_reason: reason }),
    onSuccess: () => {
      toast.success('Pembayaran ditolak dan notifikasi dikirim')
      queryClient.invalidateQueries(['admin-order', code])
      queryClient.invalidateQueries(['admin-orders'])
      setShowReject(false)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal tolak'),
  })

  if (isLoading) return <AdminLayout title="Detail Sewaan"><div className="text-center py-16 text-gray-500">Memuat...</div></AdminLayout>
  if (!booking) return <AdminLayout title="Detail Sewaan"><div className="text-center py-16 text-gray-500">Data tidak ditemukan</div></AdminLayout>

  const isPendingPayment = booking?.status === 'payment_uploaded'

  return (
    <AdminLayout title="Detail Sewaan">
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin/orders')} className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900">
              <ChevronLeft size={16} /> Kembali
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Detail Sewaan</h1>
              <p className="text-sm text-gray-500">#{booking.booking_code}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.status} size="md" />
            {isPendingPayment && (
              <div className="flex gap-2">
                <button onClick={() => setShowReject(true)}
                  className="flex items-center gap-1.5 px-4 py-2 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  <XCircle size={15} /> Tolak
                </button>
                <button onClick={() => setShowConfirm(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors">
                  <CheckCircle size={15} /> Konfirmasi
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Penyewa */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">👤 Info Penyewa</h2>
            {booking.user && (
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center font-bold text-emerald-700 dark:text-emerald-400">
                  {booking.user.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{booking.user.name}</p>
                  <p className="text-xs text-gray-500">{booking.user.email}</p>
                </div>
              </div>
            )}
            <InfoRow label="Telepon" value={booking.user?.phone || '-'} />
            <InfoRow label="Pekerjaan" value={booking.user?.occupation || '-'} />
          </div>

          {/* Kos & Kamar */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">🏠 Info Kos & Kamar</h2>
            {booking.kos?.thumbnail && <img src={booking.kos.thumbnail} alt={booking.kos.name} className="w-full h-24 object-cover rounded-xl mb-3" />}
            <InfoRow label="Nama Kos" value={booking.kos?.name} />
            <InfoRow label="Kota" value={booking.kos?.city} />
            <InfoRow label="Kamar" value={booking.room?.name} />
            <InfoRow label="Tipe" value={booking.room?.type} />
          </div>

          {/* Rincian */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">📅 Rincian Sewa</h2>
            <InfoRow label="Mulai Sewa" value={formatDate(booking.start_date)} />
            <InfoRow label="Selesai Sewa" value={formatDate(booking.end_date)} />
            <InfoRow label="Durasi" value={`${booking.duration_months} Bulan`} />
            <InfoRow label="Harga/Bulan" value={formatRupiah(booking.price_per_month)} />
            <div className="flex justify-between py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-2 mt-2">
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Total</span>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatRupiah(booking.total_price)}</span>
            </div>
            {booking.notes && <p className="text-sm text-gray-500 mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">{booking.notes}</p>}
          </div>

          {/* Pembayaran */}
          {booking.payment && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">💳 Info Pembayaran</h2>
              <InfoRow label="Nama Pengirim" value={booking.payment.sender_name} />
              <InfoRow label="Tanggal Transfer" value={formatDate(booking.payment.transfer_date)} />
              <InfoRow label="Jumlah" value={formatRupiah(booking.payment.transfer_amount)} />
              <InfoRow label="Status" value={<StatusBadge status={booking.payment.status} />} />
              {booking.payment.bank_account && (
                <InfoRow label="Rekening Tujuan" value={`${booking.payment.bank_account.bank_name} - ${booking.payment.bank_account.account_number}`} />
              )}
              {booking.payment.transfer_proof_url && (
                <div className="mt-3 cursor-pointer" onClick={() => setPreviewImg(booking.payment.transfer_proof_url)}>
                  <img src={booking.payment.transfer_proof_url} alt="Bukti" className="w-full h-40 object-cover rounded-xl hover:brightness-90 transition" />
                  <p className="text-xs text-center text-emerald-600 mt-1 flex items-center justify-center gap-1">
                    <Eye size={12} /> Klik untuk memperbesar
                  </p>
                </div>
              )}
              {booking.payment.rejection_reason && (
                <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                  <strong>Alasan Penolakan:</strong> {booking.payment.rejection_reason}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => confirmMutation.mutate()}
        isLoading={confirmMutation.isPending} confirmColor="green" confirmText="Konfirmasi Pembayaran"
        title="Konfirmasi Pembayaran?" message="Booking akan menjadi AKTIF dan notifikasi dikirim ke penyewa."
      />
      <RejectModal isOpen={showReject} onClose={() => setShowReject(false)} onConfirm={(reason) => rejectMutation.mutate(reason)} isLoading={rejectMutation.isPending} />
      <ImagePreviewModal isOpen={!!previewImg} src={previewImg} onClose={() => setPreviewImg(null)} />
    </AdminLayout>
  )
}

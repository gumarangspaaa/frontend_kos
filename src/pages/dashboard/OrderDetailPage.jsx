import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, MapPin, Calendar, CreditCard, MessageCircle } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import StatusBadge from '../../components/ui/StatusBadge'
import ImagePreviewModal from '../../components/ui/ImagePreviewModal'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatDate } from '../../lib/utils'

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 text-right max-w-xs">{value}</span>
    </div>
  )
}

export default function OrderDetailPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [previewImg, setPreviewImg] = useState(null)

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', code],
    queryFn: () => api.get(`/bookings/${code}`).then((r) => r.data.data),
  })

  const handleWhatsApp = () => {
    // Nomor WA Admin (gunakan format 62...)
    const adminPhone = '6287825815082'
    const message = `Halo Admin, saya ingin konfirmasi kedatangan untuk pemesanan kos saya.%0A%0A*Kode Booking:* ${booking.booking_code}%0A*Kos:* ${booking?.kos?.name}%0A*Kamar:* ${booking?.room?.name}%0A%0AMohon info lebih lanjut. Terima kasih.`
    window.open(`https://wa.me/${adminPhone}?text=${message}`, '_blank')
  }

  if (isLoading) return <Layout><div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-500">Memuat...</div></Layout>
  if (!booking) return <Layout><div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-500">Sewaan tidak ditemukan</div></Layout>

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate('/dashboard/orders')} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 mb-6">
          <ChevronLeft size={16} /> Kembali
        </button>
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Detail Sewaan</h1>
            <p className="text-sm text-gray-500">#{booking.booking_code}</p>
          </div>
          <StatusBadge status={booking.status} size="md" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {booking.kos && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2"><MapPin size={16} className="text-emerald-600" />Info Kos & Kamar</h2>
              {booking.kos.thumbnail && <img src={booking.kos.thumbnail} alt={booking.kos.name} className="w-full h-28 object-cover rounded-xl mb-3" />}
              <InfoRow label="Nama Kos" value={booking.kos.name} />
              <InfoRow label="Kota" value={booking.kos.city} />
              <InfoRow label="Nama Kamar" value={booking.room?.name} />
              <InfoRow label="Tipe" value={booking.room?.type} />
            </div>
          )}

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2"><Calendar size={16} className="text-emerald-600" />Rincian Sewa</h2>
            <InfoRow label="Mulai Sewa" value={formatDate(booking.start_date)} />
            <InfoRow label="Selesai Sewa" value={formatDate(booking.end_date)} />
            <InfoRow label="Durasi" value={`${booking.duration_months} Bulan`} />
            <InfoRow label="Harga/Bulan" value={formatRupiah(booking.price_per_month)} />
            <div className="flex justify-between py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-2 mt-2">
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Total</span>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatRupiah(booking.total_price)}</span>
            </div>
            {booking.notes && <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">{booking.notes}</p>}
          </div>

          {booking.payment && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 lg:col-span-2">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2"><CreditCard size={16} className="text-emerald-600" />Info Pembayaran</h2>
              {booking.payment.rejection_reason && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-3 text-sm text-red-700 dark:text-red-400">
                  <strong>Alasan Penolakan:</strong> {booking.payment.rejection_reason}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <InfoRow label="Nama Pengirim" value={booking.payment.sender_name} />
                  <InfoRow label="Tanggal Transfer" value={formatDate(booking.payment.transfer_date)} />
                  <InfoRow label="Jumlah Transfer" value={formatRupiah(booking.payment.transfer_amount)} />
                  <InfoRow label="Status" value={<StatusBadge status={booking.payment.status} />} />
                </div>
                {booking.payment.transfer_proof_url && (
                  <div className="cursor-pointer" onClick={() => setPreviewImg(booking.payment.transfer_proof_url)}>
                    <img src={booking.payment.transfer_proof_url} alt="Bukti" className="w-full h-40 object-cover rounded-xl hover:brightness-90 transition" />
                    <p className="text-xs text-center text-emerald-600 mt-1">Klik untuk memperbesar</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-3 flex-wrap">
          {booking.status === 'active' && (
            <button onClick={handleWhatsApp}
              className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg flex items-center gap-2">
              <MessageCircle size={18} /> Hubungi Admin (WhatsApp)
            </button>
          )}
          {(booking.status === 'waiting_payment' || booking.status === 'payment_rejected') && (
            <button onClick={() => navigate(`/dashboard/orders/${code}/upload-payment`)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg">
              {booking.status === 'payment_rejected' ? 'Upload Ulang Bukti' : 'Upload Bukti Transfer'}
            </button>
          )}
          <button onClick={() => navigate('/dashboard/orders')}
            className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg">
            Kembali ke Daftar
          </button>
        </div>
      </div>
      <ImagePreviewModal isOpen={!!previewImg} src={previewImg} onClose={() => setPreviewImg(null)} />
    </Layout>
  )
}

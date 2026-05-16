import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { MapPin, Calendar, CreditCard, ChevronLeft, AlertCircle, CheckCircle, Info, Hash } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import api from '../../lib/axiosConfig'
import { formatRupiah } from '../../lib/utils'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'

export default function BookingPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const selectedUnitId     = searchParams.get('unit_id')     // ID unit di DB
  const selectedUnitNumber = searchParams.get('unit_number') // nomor unit ("101", "A1")
  const selectedUnitName   = searchParams.get('unit_name')   // nama unit (optional)
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [duration, setDuration] = useState(1)
  const [startDate, setStartDate] = useState('')
  const [notes, setNotes] = useState('')
  const [activeImg, setActiveImg] = useState(0) // harus di atas, sebelum early return

  const { data: room, isLoading } = useQuery({
    queryKey: ['room-book', id],
    queryFn: () => api.get(`/rooms/${id}`).then((r) => r.data.data),
  })

  // Set default start date berdasarkan earliest_available_date dari backend
  useEffect(() => {
    if (!room) return
    if (room.earliest_available_date) {
      setStartDate(room.earliest_available_date)
    } else {
      const tmrw = new Date()
      tmrw.setDate(tmrw.getDate() + 1)
      setStartDate(tmrw.toISOString().split('T')[0])
    }
  }, [room])

  const mutation = useMutation({
    mutationFn: (data) => api.post(`/bookings`, { room_id: id, ...data }),
    onSuccess: (res) => {
      toast.success('Pesanan berhasil dibuat!')
      navigate(`/dashboard/orders/${res.data.data.booking_code}/upload-payment`)
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Gagal membuat pesanan')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!startDate) return toast.error('Pilih tanggal mulai sewa')
    mutation.mutate({
      start_date: startDate,
      duration_months: duration,
      notes,
      // Kirim room_unit_id jika user memilih unit dari KamarCard
      ...(selectedUnitId ? { room_unit_id: Number(selectedUnitId) } : {}),
    })
  }

  if (isLoading) return <Layout><div className="text-center py-20 text-gray-500">Memuat info kamar...</div></Layout>
  if (!room) return <Layout><div className="text-center py-20">Kamar tidak ditemukan</div></Layout>

  const totalPrice = room.price_per_month * duration
  const endDate = new Date(startDate)
  endDate.setMonth(endDate.getMonth() + duration)

  const minDate = room.earliest_available_date || new Date().toISOString().split('T')[0]

  // Gunakan available_stock dari backend jika ada
  const availableSlots = room.available_stock ?? (room.stock - (room.active_bookings_count ?? 0))
  const isFull = availableSlots <= 0
  const earliestFormatted = room.earliest_available_date
    ? new Date(room.earliest_available_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  // Gambar-gambar kamar untuk mini gallery
  const roomImages = room.images?.length
    ? room.images
    : [room.thumbnail || `https://picsum.photos/seed/room${room.id}/400/200`]

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 mb-6">
          <ChevronLeft size={16} /> Batal Pemesanan
        </button>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-8">Sewa Kamar</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Form */}
          <div className="lg:col-span-2 space-y-6">

            {/* Unit yang dipilih */}
            {selectedUnitNumber && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 flex gap-3">
                <Hash size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-blue-700 dark:text-blue-400 text-sm">
                    Unit {selectedUnitNumber}{selectedUnitName && selectedUnitName !== selectedUnitNumber ? ` — ${selectedUnitName}` : ''} dipilih
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-400 mt-0.5">
                    Unit ini akan langsung dipesan untukmu.
                  </p>
                </div>
              </div>
            )}

            {/* Info availability */}
            {isFull && earliestFormatted && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3">
                <AlertCircle size={18} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-700 dark:text-amber-400 text-sm">Semua unit sedang terisi</p>
                  <p className="text-sm text-amber-600 dark:text-amber-400 mt-0.5">
                    Tersedia mulai <strong>{earliestFormatted}</strong> saat penyewa sebelumnya selesai.
                  </p>
                </div>
              </div>
            )}

            {!isFull && (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 flex gap-3">
                <CheckCircle size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400 text-sm">
                    {availableSlots} unit tersedia
                  </p>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {selectedUnitNumber
                      ? `Unit ${selectedUnitNumber} sudah kamu pilih.`
                      : 'Anda bisa mulai sewa sekarang.'
                    }
                  </p>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <Calendar className="text-emerald-600" size={18} /> Detail Masa Sewa
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Tanggal Mulai Sewa</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={minDate}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  {isFull && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
                      <Info size={11} /> Paling awal: {earliestFormatted}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Durasi Sewa (Bulan)</label>
                  <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-emerald-500">
                    {[1, 3, 6, 12].map(m => <option key={m} value={m}>{m} Bulan</option>)}
                  </select>
                </div>
              </div>

              {startDate && (
                <p className="text-xs text-gray-500 mt-3">
                  Berakhir pada: <strong>{endDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                </p>
              )}
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Informasi Penyewa</h2>
              <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800"><span>Nama</span><span className="font-medium">{user?.name}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800"><span>Email</span><span className="font-medium">{user?.email}</span></div>
                <div className="flex justify-between py-1"><span>No. HP / WhatsApp</span><span className="font-medium">{user?.phone || '-'}</span></div>
              </div>
              <p className="text-xs text-orange-500 mt-2">* Pastikan nomor HP aktif untuk mempermudah komunikasi</p>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Catatan Tambahan (Opsional)</h2>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                placeholder="Contoh: Saya akan check-in sore hari..."
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">

              {/* Mini Gallery */}
              <div className="relative">
                <img
                  src={typeof roomImages[activeImg] === 'string' ? roomImages[activeImg] : roomImages[activeImg]?.url || room.thumbnail}
                  alt="Kamar"
                  className="w-full h-36 object-cover"
                />
                {roomImages.length > 1 && (
                  <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                    {roomImages.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeImg ? 'bg-white scale-125' : 'bg-white/50'}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="p-5">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">{room.kos?.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">{room.name} • {room.type}</p>
                  {selectedUnitNumber && (
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">
                      Unit {selectedUnitNumber}
                    </span>
                  )}
                </div>
                <div className="flex items-start gap-1 text-xs text-gray-500 mb-4">
                  <MapPin size={14} className="flex-shrink-0 mt-0.5" /> {room.kos?.address}, {room.kos?.city}
                </div>

                <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-4 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Harga per Bulan</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{formatRupiah(room.price_per_month)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Durasi Sewa</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{duration} Bulan</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Slot Tersedia</span>
                    <span className={`font-medium ${availableSlots > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                      {availableSlots} dari {room.stock} unit
                    </span>
                  </div>
                </div>

                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Total Pembayaran</span>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatRupiah(totalPrice)}</span>
                  </div>
                  <p className="text-[10px] text-emerald-600/70">Sudah termasuk semua biaya</p>
                </div>

                <button onClick={handleSubmit} disabled={mutation.isPending}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
                  <CreditCard size={18} /> {mutation.isPending ? 'Memproses...' : 'Buat Pesanan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Copy, AlertCircle, CheckCircle, TrendingDown, TrendingUp } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import FileUpload from '../../components/ui/FileUpload'
import api from '../../lib/axiosConfig'
import { formatRupiah } from '../../lib/utils'
import toast from 'react-hot-toast'

// Format angka ke format Rupiah dengan titik (tanpa Rp prefix)
function formatRupiahInput(value) {
  const num = value.replace(/\D/g, '')
  if (!num) return ''
  return Number(num).toLocaleString('id-ID')
}

const schema = z.object({
  bank_account_id: z.string().min(1, 'Pilih rekening tujuan'),
  sender_name: z.string().min(2, 'Nama pengirim wajib diisi'),
  transfer_date: z.string().min(1, 'Tanggal transfer wajib diisi'),
})

export default function UploadPaymentPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [proofFile, setProofFile] = useState(null)
  const [transferAmountDisplay, setTransferAmountDisplay] = useState('')
  const [transferAmountRaw, setTransferAmountRaw] = useState(0)

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', code],
    queryFn: () => api.get(`/bookings/${code}`).then((r) => r.data.data),
  })

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  // Hitung selisih transfer
  const totalRequired = booking?.total_price || 0
  const diff = transferAmountRaw - totalRequired
  const hasAmount = transferAmountRaw > 0

  const getAmountStatus = () => {
    if (!hasAmount || !totalRequired) return null
    if (diff < 0) return { type: 'kurang', amount: Math.abs(diff) }
    if (diff > 0) return { type: 'lebih', amount: diff }
    return { type: 'sesuai' }
  }
  const amountStatus = getAmountStatus()

  const handleAmountChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '')
    setTransferAmountRaw(Number(raw))
    setTransferAmountDisplay(formatRupiahInput(e.target.value))
  }

  const mutation = useMutation({
    mutationFn: (data) => {
      const fd = new FormData()
      fd.append('bank_account_id', data.bank_account_id)
      fd.append('sender_name', data.sender_name)
      fd.append('transfer_date', data.transfer_date)
      fd.append('transfer_amount', transferAmountRaw)
      if (proofFile) fd.append('transfer_proof', proofFile)
      return api.post(`/bookings/${code}/upload-payment`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => {
      toast.success('Bukti transfer berhasil dikirim!')
      setTimeout(() => navigate('/dashboard/orders'), 2000)
    },
    onError: (err) => {
      const errs = err.response?.data?.errors
      if (errs) Object.values(errs).flat().forEach((m) => toast.error(m))
      else toast.error(err.response?.data?.message || 'Gagal upload bukti')
    },
  })

  const onSubmit = (data) => {
    if (!proofFile) { toast.error('Upload foto bukti transfer terlebih dahulu'); return }
    if (transferAmountRaw <= 0) { toast.error('Masukkan jumlah yang ditransfer'); return }
    mutation.mutate(data)
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Nomor rekening disalin!')
  }

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto px-4 py-16 text-center text-gray-500">Memuat...</div></Layout>

  const isRejected = booking?.status === 'payment_rejected'

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          {isRejected ? 'Upload Ulang Bukti Transfer' : 'Upload Bukti Transfer'}
        </h1>

        {isRejected && booking?.payment?.rejection_reason && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6 flex gap-3">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-700 dark:text-red-400 text-sm">Pembayaran Sebelumnya Ditolak</p>
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">{booking.payment.rejection_reason}</p>
            </div>
          </div>
        )}

        {/* Total card */}
        <div className="bg-emerald-600 rounded-2xl p-5 text-white mb-6">
          <p className="text-emerald-100 text-sm mb-1">Total yang harus ditransfer</p>
          <p className="text-3xl font-bold">{formatRupiah(booking?.total_price)}</p>
          <p className="text-emerald-200 text-xs mt-1">
            {formatRupiah(booking?.price_per_month)} × {booking?.duration_months} bulan
          </p>
        </div>

        {/* Bank accounts */}
        {booking?.kos?.bank_accounts?.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 mb-6">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Rekening Tujuan Transfer</h2>
            {booking.kos.bank_accounts.map((bank) => (
              <div key={bank.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl mb-2 last:mb-0">
                <div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{bank.bank_name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{bank.account_number}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">a/n {bank.account_holder}</p>
                </div>
                <button onClick={() => copyToClipboard(bank.account_number)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-medium hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors">
                  <Copy size={12} /> Salin
                </button>
              </div>
            ))}
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-3 flex items-center gap-1">
              <AlertCircle size={12} /> Transfer TEPAT sesuai jumlah. Biaya transfer ditanggung penyewa.
            </p>
          </div>
        )}

        {/* Form */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Form Bukti Transfer</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Rekening yang Digunakan</label>
              <div className="space-y-2">
                {booking?.kos?.bank_accounts?.map((bank) => (
                  <label key={bank.id} className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input {...register('bank_account_id')} type="radio" value={bank.id} className="text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{bank.bank_name}</p>
                      <p className="text-xs text-gray-500">{bank.account_number} — {bank.account_holder}</p>
                    </div>
                  </label>
                ))}
              </div>
              {errors.bank_account_id && <p className="text-red-500 text-xs mt-1">{errors.bank_account_id.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Nama Pengirim Transfer</label>
              <input {...register('sender_name')} type="text" placeholder="Sesuai nama di rekening"
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {errors.sender_name && <p className="text-red-500 text-xs mt-1">{errors.sender_name.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Tanggal Transfer</label>
              <input {...register('transfer_date')} type="date" max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {errors.transfer_date && <p className="text-red-500 text-xs mt-1">{errors.transfer_date.message}</p>}
            </div>

            {/* Transfer Amount with auto-format + validation */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                Jumlah yang Ditransfer (Rp)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={transferAmountDisplay}
                  onChange={handleAmountChange}
                  placeholder={totalRequired ? Number(totalRequired).toLocaleString('id-ID') : '0'}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-colors ${
                    !hasAmount
                      ? 'border-gray-300 dark:border-gray-600 focus:ring-emerald-500'
                      : amountStatus?.type === 'sesuai'
                      ? 'border-emerald-500 focus:ring-emerald-500'
                      : amountStatus?.type === 'kurang'
                      ? 'border-red-400 focus:ring-red-400'
                      : 'border-orange-400 focus:ring-orange-400'
                  }`}
                />
              </div>

              {/* Inline status alert */}
              {hasAmount && amountStatus && (
                <div className={`mt-2 flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                  amountStatus.type === 'sesuai'
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                    : amountStatus.type === 'kurang'
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                    : 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800'
                }`}>
                  {amountStatus.type === 'sesuai' && (
                    <><CheckCircle size={15} /> Jumlah sesuai ✓</>
                  )}
                  {amountStatus.type === 'kurang' && (
                    <><TrendingDown size={15} /> Kurang {formatRupiah(amountStatus.amount)} dari total yang harus dibayar</>
                  )}
                  {amountStatus.type === 'lebih' && (
                    <><TrendingUp size={15} /> Kelebihan {formatRupiah(amountStatus.amount)} dari total yang harus dibayar</>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">Foto Bukti Transfer</label>
              <FileUpload onChange={setProofFile} maxSizeMB={2} label="Upload Bukti Transfer" />
            </div>

            <button type="submit" disabled={mutation.isPending}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors">
              {mutation.isPending ? 'Mengirim...' : 'Kirim Bukti Transfer'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}

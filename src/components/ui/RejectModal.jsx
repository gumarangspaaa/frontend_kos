import { useState } from 'react'

export default function RejectModal({ isOpen, onClose, onConfirm, isLoading }) {
  const [reason, setReason] = useState('')

  if (!isOpen) return null

  const handleSubmit = () => {
    if (!reason.trim() || reason.trim().length < 10) return
    onConfirm(reason.trim())
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Tolak Pembayaran</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">Berikan alasan penolakan kepada penyewa.</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          placeholder="Contoh: Jumlah transfer tidak sesuai. Mohon transfer ulang sesuai total tagihan..."
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
        />
        {reason.trim().length > 0 && reason.trim().length < 10 && (
          <p className="text-red-500 text-xs mt-1">Alasan minimal 10 karakter</p>
        )}
        <div className="flex gap-3 justify-end mt-4">
          <button onClick={onClose} disabled={isLoading}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || reason.trim().length < 10}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Memproses...' : 'Tolak Pembayaran'}
          </button>
        </div>
      </div>
    </div>
  )
}

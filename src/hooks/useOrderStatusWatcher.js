import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import api from '../lib/axiosConfig'

// Pesan notifikasi berdasarkan perubahan status
const STATUS_TRANSITIONS = {
  payment_uploaded_to_active: {
    message: '🎉 Pembayaran diverifikasi! Kos kamu sekarang aktif.',
    type: 'success',
  },
  payment_uploaded_to_payment_rejected: {
    message: '❌ Pembayaran ditolak. Silakan upload ulang bukti transfer.',
    type: 'error',
  },
  waiting_payment_to_cancelled: {
    message: '⚠️ Sewaan dibatalkan otomatis karena waktu habis.',
    type: 'error',
  },
  active_to_completed: {
    message: '✅ Masa sewa kamu telah selesai. Terima kasih!',
    type: 'success',
  },
}

/**
 * Hook untuk polling status booking user & menampilkan toast
 * saat ada perubahan status (misal: admin verifikasi pembayaran).
 *
 * @param {boolean} enabled - aktifkan polling (hanya saat user login)
 * @param {number} intervalMs - interval polling dalam ms (default: 10 detik)
 */
export function useOrderStatusWatcher(enabled = true, intervalMs = 10000) {
  // Simpan snapshot status booking sebelumnya
  const prevStatusMap = useRef({})
  const isFirstFetch = useRef(true)

  const { data } = useQuery({
    queryKey: ['bookings-watcher'],
    queryFn: () =>
      api.get('/bookings', { params: { per_page: 50 } }).then((r) => r.data.data),
    enabled,
    refetchInterval: intervalMs,
    refetchOnWindowFocus: true,
    staleTime: 0,
  })

  useEffect(() => {
    if (!data) return

    // Skip deteksi pada fetch pertama (hindari notif saat halaman dibuka)
    if (isFirstFetch.current) {
      isFirstFetch.current = false
      const initial = {}
      data.forEach((b) => { initial[b.id] = b.status })
      prevStatusMap.current = initial
      return
    }

    data.forEach((booking) => {
      const prevStatus = prevStatusMap.current[booking.id]
      const newStatus = booking.status

      if (!prevStatus || prevStatus === newStatus) return

      const key = `${prevStatus}_to_${newStatus}`
      const transition = STATUS_TRANSITIONS[key]

      if (transition) {
        if (transition.type === 'success') {
          toast.success(transition.message, {
            duration: 6000,
            icon: null,
            style: {
              background: '#065f46',
              color: '#fff',
              borderRadius: '12px',
              fontWeight: '500',
            },
          })
        } else {
          toast.error(transition.message, {
            duration: 6000,
            icon: null,
            style: {
              background: '#991b1b',
              color: '#fff',
              borderRadius: '12px',
              fontWeight: '500',
            },
          })
        }
      }

      // Update snapshot
      prevStatusMap.current[booking.id] = newStatus
    })
  }, [data])
}

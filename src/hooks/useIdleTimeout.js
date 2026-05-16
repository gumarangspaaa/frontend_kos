import { useEffect, useRef, useCallback } from 'react'
import useAuthStore from '../store/authStore'

// Event yang dianggap sebagai "aktivitas user"
const ACTIVITY_EVENTS = [
  'mousemove',
  'mousedown',
  'keydown',
  'touchstart',
  'scroll',
  'click',
]

/**
 * useIdleTimeout — auto logout jika user tidak aktif
 * @param {number} timeoutMinutes - menit idle sebelum logout (default: 30)
 */
export default function useIdleTimeout(timeoutMinutes = 30) {
  const { isAuthenticated, logout } = useAuthStore()
  const timerRef = useRef(null)

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(() => {
      // Hanya logout jika user sedang login
      if (useAuthStore.getState().isAuthenticated) {
        logout()
        window.location.href = '/login?reason=idle'
      }
    }, timeoutMinutes * 60 * 1000)
  }, [timeoutMinutes, logout])

  useEffect(() => {
    // Hanya aktifkan jika user sudah login
    if (!isAuthenticated) {
      if (timerRef.current) clearTimeout(timerRef.current)
      return
    }

    // Mulai timer dan pasang event listener
    resetTimer()
    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, resetTimer, { passive: true })
    )

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, resetTimer)
      )
    }
  }, [isAuthenticated, resetTimer])
}

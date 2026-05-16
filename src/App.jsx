import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import AppRoutes from './routes/AppRoutes'
import useAuthStore from './store/authStore'
import useThemeStore from './store/themeStore'
import useIdleTimeout from './hooks/useIdleTimeout'

export default function App() {
  const [isInitializing, setIsInitializing] = useState(true)
  const { checkAuth } = useAuthStore()
  const { isDark } = useThemeStore()

  // Auto logout setelah 30 menit tidak aktif
  useIdleTimeout(30)

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [isDark])

  useEffect(() => {
    checkAuth().finally(() => setIsInitializing(false))
  }, [checkAuth])

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster 
        position="top-center" 
        toastOptions={{ 
          duration: 3000,
          className: 'dark:bg-gray-800 dark:text-white border border-gray-200 dark:border-gray-700 shadow-lg'
        }} 
      />
    </BrowserRouter>
  )
}

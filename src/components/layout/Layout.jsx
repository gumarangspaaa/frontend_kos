import Navbar from './Navbar'
import Footer from './Footer'
import useAuthStore from '../../store/authStore'
import { useOrderStatusWatcher } from '../../hooks/useOrderStatusWatcher'

function OrderStatusWatcher() {
  const { isAuthenticated, user } = useAuthStore()
  // Hanya aktif untuk user biasa (bukan admin), saat sudah login
  const enabled = isAuthenticated && user?.role !== 'admin'
  useOrderStatusWatcher(enabled)
  return null
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <OrderStatusWatcher />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}

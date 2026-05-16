import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import useAuthStore from '../store/authStore'

// Public Pages
import HomePage from '../pages/public/HomePage'
import KosListPage from '../pages/public/KosListPage'
import KosDetailPage from '../pages/public/KosDetailPage'
import BookingPage from '../pages/public/BookingPage'

// Auth Pages
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'

// Dashboard Pages (User)
import OrdersPage from '../pages/dashboard/OrdersPage'
import OrderDetailPage from '../pages/dashboard/OrderDetailPage'
import UploadPaymentPage from '../pages/dashboard/UploadPaymentPage'
import ProfilePage from '../pages/dashboard/ProfilePage'
import ChangePasswordPage from '../pages/dashboard/ChangePasswordPage'

// Admin Pages
import AdminDashboard from '../pages/admin/DashboardPage'
import AdminOrdersPage from '../pages/admin/OrdersPage'
import AdminOrderDetailPage from '../pages/admin/OrderDetailPage'
import AdminKosPage from '../pages/admin/KosPage'
import AdminKosFormPage from '../pages/admin/KosFormPage'
import AdminRoomsPage from '../pages/admin/RoomsPage'
import AdminRoomFormPage from '../pages/admin/RoomFormPage'
import AdminBankAccountsPage from '../pages/admin/BankAccountsPage'
import AdminReportsPage from '../pages/admin/ReportsPage'
import AdminProfilePage from '../pages/admin/AdminProfilePage'
import AdminChangePasswordPage from '../pages/admin/AdminChangePasswordPage'
import NotFoundPage from '../pages/NotFoundPage'

const PrivateRoute = () => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

const AdminRoute = () => {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}

const GuestRoute = () => {
  const { isAuthenticated, user } = useAuthStore()
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/'} replace />
  }
  return <Outlet />
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/kos" element={<KosListPage />} />
      <Route path="/kos/:slug" element={<KosDetailPage />} />

      {/* Guest Routes (Auth) */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Private Routes (User) */}
      <Route element={<PrivateRoute />}>
        <Route path="/booking/:id" element={<BookingPage />} />
        <Route path="/dashboard/orders" element={<OrdersPage />} />
        <Route path="/dashboard/orders/:code" element={<OrderDetailPage />} />
        <Route path="/dashboard/orders/:code/upload-payment" element={<UploadPaymentPage />} />
        <Route path="/dashboard/profile" element={<ProfilePage />} />
        <Route path="/dashboard/change-password" element={<ChangePasswordPage />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminRoute />}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:code" element={<AdminOrderDetailPage />} />
        <Route path="kos" element={<AdminKosPage />} />
        <Route path="kos/create" element={<AdminKosFormPage />} />
        <Route path="kos/:id/edit" element={<AdminKosFormPage />} />
        <Route path="rooms" element={<AdminRoomsPage />} />
        <Route path="rooms/create" element={<AdminRoomFormPage />} />
        <Route path="rooms/:id/edit" element={<AdminRoomFormPage />} />
        <Route path="bank-accounts" element={<AdminBankAccountsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
        <Route path="change-password" element={<AdminChangePasswordPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

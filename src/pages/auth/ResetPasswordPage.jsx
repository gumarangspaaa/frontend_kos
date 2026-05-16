import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Clock, AlertTriangle } from 'lucide-react'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'
import Logo from '../../components/ui/Logo'

const schema = z.object({
  password: z.string().min(8, 'Password minimal 8 karakter'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  message: 'Konfirmasi password tidak cocok',
  path: ['password_confirmation'],
})

export default function ResetPasswordPage() {
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [success, setSuccess] = useState(false)
  const [tokenStatus, setTokenStatus] = useState('checking') // 'checking' | 'valid' | 'expired'
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const token = searchParams.get('token')
  const email = searchParams.get('email')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  // Cek validitas token saat halaman dibuka
  useEffect(() => {
    if (!token || !email) { setTokenStatus('expired'); return }

    api.post('/auth/check-reset-token', { token, email })
      .then((res) => {
        if (res.data.valid) {
          setTokenStatus('valid')
        } else {
          setTokenStatus('expired')
        }
      })
      .catch(() => setTokenStatus('expired'))
  }, [token, email])

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/reset-password', { ...data, token, email })
      toast.success('Password berhasil direset!')
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2500)
    } catch (err) {
      const expired = err.response?.data?.expired
      if (expired) {
        setTokenStatus('expired')
      } else {
        toast.error(err.response?.data?.message || 'Reset password gagal.')
      }
    }
  }

  // ── Loading check ───────────────────────────────────────────────────────────
  if (tokenStatus === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Memeriksa link...</p>
        </div>
      </div>
    )
  }

  // ── Expired UI ──────────────────────────────────────────────────────────────
  if (tokenStatus === 'expired') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <Logo className="w-12 h-12" />
            <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">KosKita</h1>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-red-200 dark:border-red-800 p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <Clock size={32} className="text-red-500" />
              </div>
            </div>

            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Link Kadaluarsa</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Link reset password ini sudah <span className="text-red-500 font-semibold">tidak berlaku</span> karena telah melewati batas waktu 10 menit atau sudah pernah digunakan.
            </p>

            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-3 mb-6">
              <div className="flex items-start gap-2">
                <AlertTriangle size={15} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 dark:text-amber-400 text-left">
                  Setiap link reset password hanya berlaku <strong>10 menit</strong> dan hanya bisa digunakan sekali untuk keamanan akun Anda.
                </p>
              </div>
            </div>

            <Link
              to="/forgot-password"
              className="block w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors text-center mb-3"
            >
              Minta Link Baru
            </Link>
            <Link to="/login" className="text-sm text-gray-500 dark:text-gray-400 hover:underline">
              Kembali ke Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Main Form ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo className="w-12 h-12" />
          <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">KosKita</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          {success ? (
            <div className="text-center">
              <p className="text-emerald-600 text-4xl mb-4">✅</p>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Password Berhasil Direset!</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Mengalihkan ke halaman login...</p>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">Reset Password</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Buat password baru untuk akun <span className="font-medium text-gray-700 dark:text-gray-300">{email}</span></p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password Baru</label>
                  <div className="relative">
                    <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Min. 8 karakter"
                      className="w-full px-3 pr-10 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Konfirmasi Password Baru</label>
                  <div className="relative">
                    <input {...register('password_confirmation')} type={showConfirm ? 'text' : 'password'} placeholder="Ulangi password"
                      className="w-full px-3 pr-10 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password_confirmation && <p className="text-red-500 text-xs mt-1">{errors.password_confirmation.message}</p>}
                </div>

                <button type="submit" disabled={isSubmitting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors">
                  {isSubmitting ? 'Memproses...' : 'Reset Password'}
                </button>
              </form>

              <Link to="/login" className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                Kembali ke Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

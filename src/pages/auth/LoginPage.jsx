import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'
import Logo from '../../components/ui/Logo'

const schema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  remember: z.boolean().optional(),
})

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false)
  const { login, isLoading } = useAuthStore()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // Tampilkan pesan jika logout karena idle
  useEffect(() => {
    if (searchParams.get('reason') === 'idle') {
      toast('Sesi Anda telah berakhir karena tidak aktif. Silakan login kembali.', {
        icon: '⏰',
        duration: 5000,
      })
    }
  }, [])

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    try {
      const result = await login(data)
      toast.success('Selamat datang kembali!')
      if (result.user?.role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login gagal. Periksa email dan password Anda.'
      toast.error(msg)
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-950">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 to-emerald-800 flex-col justify-center items-center p-12 text-white">
        <Logo className="w-20 h-20 mb-6 drop-shadow-lg" />
        <h1 className="text-4xl font-bold mb-4">KosKita</h1>
        <p className="text-emerald-100 text-center text-lg max-w-sm leading-relaxed">
          Temukan dan sewa kos impian Anda dengan mudah, aman, dan terpercaya.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-4 w-full max-w-sm">
          {[['10+', 'Kota'], ['100+', 'Kos'], ['1000+', 'Penyewa'], ['5★', 'Rating']].map(([val, label]) => (
            <div key={label} className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold">{val}</div>
              <div className="text-emerald-200 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex flex-col items-center mb-8">
            <Logo className="w-12 h-12" />
            <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">KosKita</h1>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors mb-5"
            >
              <ArrowLeft size={15} />
              Kembali ke Beranda
            </Link>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Masuk</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Masuk ke akun KosKita Anda</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input {...register('email')} type="email" placeholder="nama@email.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input {...register('remember')} type="checkbox"
                    className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Ingat saya</span>
                </label>
                <Link to="/forgot-password" className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline">
                  Lupa Password?
                </Link>
              </div>

              <button type="submit" disabled={isLoading}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors">
                {isLoading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
              Belum punya akun?{' '}
              <Link to="/register" className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

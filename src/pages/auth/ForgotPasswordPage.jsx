import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'
import Logo from '../../components/ui/Logo'

const schema = z.object({
  email: z.string().email('Format email tidak valid'),
})

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }) => {
    try {
      await api.post('/auth/forgot-password', { email })
      setSubmittedEmail(email)
      setSent(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim link reset. Coba lagi.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo className="w-12 h-12" />
          <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">KosKita</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          {sent ? (
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle size={48} className="text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Email Terkirim!</h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
                Link reset password telah dikirim ke <strong>{submittedEmail}</strong>.{' '}
                Cek inbox atau folder spam Anda. Link akan <span className="text-amber-600 dark:text-amber-400 font-semibold">kadaluarsa dalam 10 menit</span>.
              </p>
              <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 hover:underline">
                <ArrowLeft size={16} /> Kembali ke Login
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Lupa Password</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                Masukkan email Anda dan kami akan mengirimkan link untuk mereset password.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input {...register('email')} type="email" placeholder="nama@email.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>

                <button type="submit" disabled={isSubmitting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
                  {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                  {isSubmitting ? 'Mengirim...' : 'Kirim Link Reset'}
                </button>
              </form>

              <Link to="/login" className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                <ArrowLeft size={16} /> Kembali ke Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

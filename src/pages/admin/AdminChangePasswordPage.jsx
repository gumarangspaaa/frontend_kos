import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'

const schema = z.object({
  current_password: z.string().min(1, 'Password saat ini wajib diisi'),
  password: z.string().min(8, 'Password baru minimal 8 karakter'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  message: 'Konfirmasi password tidak cocok',
  path: ['password_confirmation'],
}).refine((d) => d.password !== d.current_password, {
  message: 'Password baru harus berbeda dari password lama',
  path: ['password'],
})

export default function AdminChangePasswordPage() {
  const [show, setShow] = useState({ cur: false, new: false, conf: false })
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data) => {
    try {
      await api.put('/user/password', data)
      toast.success('Password berhasil diperbarui')
      reset()
    } catch (err) {
      const errs = err.response?.data?.errors
      if (errs) Object.values(errs).flat().forEach((m) => toast.error(m))
      else toast.error(err.response?.data?.message || 'Gagal memperbarui password')
    }
  }

  const PasswordField = ({ label, name, showKey }) => (
    <div>
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">{label}</label>
      <div className="relative">
        <input {...register(name)} type={show[showKey] ? 'text' : 'password'} placeholder="••••••••"
          className="w-full px-3 pr-10 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        <button type="button" onClick={() => setShow((s) => ({ ...s, [showKey]: !s[showKey] }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          {show[showKey] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
    </div>
  )

  return (
    <AdminLayout title="Ganti Password">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Ganti Password</h1>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <PasswordField label="Password Saat Ini" name="current_password" showKey="cur" />
            <PasswordField label="Password Baru" name="password" showKey="new" />
            <PasswordField label="Konfirmasi Password Baru" name="password_confirmation" showKey="conf" />

            <button type="submit" disabled={isSubmitting}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors">
              {isSubmitting ? 'Menyimpan...' : 'Simpan Password'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}

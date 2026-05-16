import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, Lock } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import useAuthStore from '../../store/authStore'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'

const schema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter'),
  phone: z.string().optional(),
  occupation: z.enum(['mahasiswa', 'karyawan', 'wiraswasta', 'lainnya']).optional(),
  // gender tidak termasuk — ditetapkan saat registrasi & tidak bisa diubah
})

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [avatar, setAvatar] = useState(null)
  const [preview, setPreview] = useState(user?.avatar_url || user?.avatar || null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      occupation: user?.occupation || '',
    },
  })

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 1024 * 1024) { toast.error('Ukuran file maksimal 1MB'); return }
    setAvatar(file)
    setPreview(URL.createObjectURL(file))
  }

  const onSubmit = async (data) => {
    try {
      const fd = new FormData()
      fd.append('name', data.name)
      if (data.phone) fd.append('phone', data.phone)
      if (data.occupation) fd.append('occupation', data.occupation)
      // gender tidak dikirim — tidak bisa diubah setelah registrasi
      if (avatar) fd.append('avatar', avatar)
      fd.append('_method', 'PUT')

      const res = await api.post('/user/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setUser(res.data.user)
      toast.success('Profil berhasil diperbarui')
    } catch (err) {
      const errs = err.response?.data?.errors
      if (errs) Object.values(errs).flat().forEach(m => toast.error(m))
      else toast.error(err.response?.data?.message || 'Gagal memperbarui profil')
    }
  }

  const initial = user?.name?.[0]?.toUpperCase() || 'U'

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Pengaturan Profil</h1>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
            <div className="relative">
              {preview ? (
                <img src={preview} alt="Avatar" className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-emerald-600 text-white flex items-center justify-center text-2xl font-bold">
                  {initial}
                </div>
              )}
              {/* Overlay klik langsung di foto */}
              <label className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                <Camera size={20} className="text-white" />
                <input type="file" accept="image/jpg,image/jpeg,image/png" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
            <div>
              <label className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                Ganti Foto
                <input type="file" accept="image/jpg,image/jpeg,image/png" onChange={handleAvatarChange} className="hidden" />
              </label>
              <p className="text-xs text-gray-400 mt-1">JPG/PNG, max 1MB</p>
              {avatar && <p className="text-xs text-emerald-600 mt-0.5">✓ {avatar.name}</p>}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Nama Lengkap</label>
              <input {...register('name')} type="text"
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Email</label>
              <input value={user?.email || ''} readOnly type="email"
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed" />
              <p className="text-xs text-gray-400 mt-1">Email tidak dapat diubah</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Nomor Telepon</label>
              <input {...register('phone')} type="tel"
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Pekerjaan</label>
                <select {...register('occupation')}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">-- Pilih --</option>
                  <option value="mahasiswa">Mahasiswa</option>
                  <option value="karyawan">Karyawan</option>
                  <option value="wiraswasta">Wiraswasta</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>

              {/* Jenis Kelamin — read-only, ditetapkan saat registrasi */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                  Jenis Kelamin
                </label>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <span className="flex-1 text-sm text-gray-700 dark:text-gray-300 font-medium capitalize">
                    {user?.gender
                      ? user.gender === 'laki-laki' ? '👨 Laki-laki' : '👩 Perempuan'
                      : <span className="text-gray-400 italic">Belum diisi</span>
                    }
                  </span>
                  <Lock size={13} className="text-gray-400 flex-shrink-0" />
                </div>
                <p className="text-xs text-gray-400 mt-1">Ditetapkan saat pendaftaran</p>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors">
              {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}

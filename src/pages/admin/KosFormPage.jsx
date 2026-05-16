import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, Plus, X } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import FileUpload from '../../components/ui/FileUpload'
import TagInput from '../../components/ui/TagInput'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'

export default function AdminKosFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [thumbnail, setThumbnail] = useState(null)
  const [gallery, setGallery] = useState([])
  const [facilities, setFacilities] = useState([])
  const [rules, setRules] = useState([])

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  const { data: kos, isLoading: isFetching } = useQuery({
    queryKey: ['admin-kos-detail', id],
    queryFn: () => api.get(`/admin/kos/${id}`).then((r) => r.data.data),
    enabled: isEdit,
  })

  useEffect(() => {
    if (kos && isEdit) {
      reset({
        name: kos.name, type: kos.type, address: kos.address, district: kos.district,
        city: kos.city, province: kos.province, description: kos.description,
        maps_url: kos.maps_url || '',
      })
      setFacilities(kos.facilities || [])
      setRules(kos.rules || [])
    }
  }, [kos, isEdit, reset])

  const mutation = useMutation({
    mutationFn: (data) => {
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => fd.append(k, v || ''))
      
      if (thumbnail) fd.append('thumbnail', thumbnail)
      gallery.forEach((g) => fd.append('gallery[]', g))
      facilities.forEach((f) => fd.append('facilities[]', f))
      rules.forEach((r) => fd.append('rules[]', r))

      if (isEdit) {
        fd.append('_method', 'PUT')
        return api.post(`/admin/kos/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
      return api.post('/admin/kos', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Kos diperbarui' : 'Kos ditambahkan')
      queryClient.invalidateQueries(['admin-kos'])
      navigate('/admin/kos')
    },
    onError: (err) => {
      const msgs = err.response?.data?.errors
      if (msgs) Object.values(msgs).flat().forEach((m) => toast.error(m))
      else toast.error(err.response?.data?.message || 'Terjadi kesalahan')
    },
  })

  const onSubmit = (data) => {
    if (!isEdit && !thumbnail) { toast.error('Thumbnail wajib diupload'); return }
    mutation.mutate(data)
  }

  if (isEdit && isFetching) return <AdminLayout><div className="p-8">Memuat...</div></AdminLayout>

  const InputRow = ({ label, name, type = 'text', req = false, ...props }) => (
    <div>
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
        {label} {req && <span className="text-red-500">*</span>}
      </label>
      <input {...register(name, { required: req ? 'Wajib diisi' : false })} type={type} {...props}
        className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
    </div>
  )

  return (
    <AdminLayout title={isEdit ? 'Edit Kos' : 'Tambah Kos'}>
      <div className="max-w-4xl space-y-6">
        <button onClick={() => navigate('/admin/kos')} className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900">
          <ChevronLeft size={16} /> Kembali
        </button>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? 'Edit Kos' : 'Tambah Kos Baru'}</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Informasi Umum</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputRow label="Nama Kos" name="name" req />
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Tipe Kos <span className="text-red-500">*</span></label>
                <select {...register('type', { required: 'Wajib dipilih' })}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">-- Pilih Tipe --</option>
                  <option value="putra">Putra</option>
                  <option value="putri">Putri</option>
                  <option value="campur">Campur</option>
                </select>
                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Deskripsi</label>
              <textarea {...register('description')} rows={4}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputRow label="Alamat Lengkap" name="address" req />
              <InputRow label="Kecamatan (District)" name="district" req />
              <InputRow label="Kota" name="city" req />
              <InputRow label="Provinsi" name="province" req />
              <div className="md:col-span-2">
                <InputRow label="Link Google Maps" name="maps_url" placeholder="https://maps.google.com/..." />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Fasilitas & Peraturan</h2>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Fasilitas Bersama (Tekan Enter)</label>
              <TagInput value={facilities} onChange={setFacilities} placeholder="Contoh: WiFi, Dapur, Parkir Motor..." />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Peraturan Kos (Tekan Enter)</label>
              <TagInput value={rules} onChange={setRules} placeholder="Contoh: Dilarang bawa hewan peliharaan..." />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Foto & Galeri</h2>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                Thumbnail Utama {!isEdit && <span className="text-red-500">*</span>}
              </label>
              {isEdit && kos?.thumbnail && !thumbnail && (
                <div className="mb-2"><img src={kos.thumbnail} alt="Current" className="h-32 rounded-lg object-cover" /></div>
              )}
              <FileUpload onChange={setThumbnail} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                Galeri Tambahan (Maks 5 foto)
              </label>
              <input type="file" multiple accept="image/*" onChange={(e) => setGallery(Array.from(e.target.files))}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
              {gallery.length > 0 && <p className="text-xs mt-1 text-emerald-600">{gallery.length} foto dipilih</p>}
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => navigate('/admin/kos')} className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg">Batal</button>
            <button type="submit" disabled={mutation.isPending} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg">
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Kos'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}

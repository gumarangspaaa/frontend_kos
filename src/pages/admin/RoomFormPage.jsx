import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import FileUpload from '../../components/ui/FileUpload'
import TagInput from '../../components/ui/TagInput'
import RoomUnitsPanel from './RoomUnitsPanel'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'

export default function AdminRoomFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [thumbnail, setThumbnail] = useState(null)
  const [gallery, setGallery] = useState([])
  const [facilities, setFacilities] = useState([])

  const { register, handleSubmit, reset, formState: { errors }, watch, setValue } = useForm()

  const { data: kosList } = useQuery({
    queryKey: ['admin-kos-list-all'],
    queryFn: () => api.get('/admin/kos', { params: { per_page: 100 } }).then((r) => r.data.data),
  })

  const { data: room, isLoading: isFetching } = useQuery({
    queryKey: ['admin-room-detail', id],
    queryFn: () => api.get(`/admin/rooms/${id}`).then((r) => r.data.data),
    enabled: isEdit,
  })

  useEffect(() => {
    if (room && isEdit) {
      reset({
        kos_id: room.kos_id, 
        name: room.name, 
        type: room.type, 
        price_per_month: room.price_per_month ? String(room.price_per_month).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '',
        stock: room.stock, 
        size_sqm: room.size_sqm || '', 
        description: room.description || '',
      })
      setFacilities(room.facilities?.map(f => f.name) || [])
    }
  }, [room, isEdit, reset])

  const mutation = useMutation({
    mutationFn: (data) => {
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => fd.append(k, v || ''))
      
      if (thumbnail) fd.append('thumbnail', thumbnail)
      gallery.forEach((g) => fd.append('gallery[]', g))
      facilities.forEach((f) => fd.append('facilities[]', f))

      if (isEdit) {
        fd.append('_method', 'PUT')
        return api.post(`/admin/rooms/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
      return api.post('/admin/rooms', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: (res) => {
      toast.success(isEdit ? 'Kamar diperbarui' : 'Kamar ditambahkan')
      queryClient.invalidateQueries(['admin-rooms'])
      if (isEdit) {
        queryClient.invalidateQueries(['admin-room-detail', id])
        queryClient.invalidateQueries(['admin-room-units', id]) // Tambahkan ini agar tabel unit langsung me-refresh
      } else if (res.data?.data?.id) {
        navigate(`/admin/rooms/${res.data.data.id}/edit`, { replace: true })
      } else {
        navigate('/admin/rooms')
      }
    },
    onError: (err) => {
      const msgs = err.response?.data?.errors
      if (msgs) Object.values(msgs).flat().forEach((m) => toast.error(m))
      else toast.error(err.response?.data?.message || 'Terjadi kesalahan')
    },
  })

  const onSubmit = (data) => {
    if (!isEdit && !thumbnail) { toast.error('Thumbnail wajib diupload'); return }
    
    // Hapus format titik pada harga sebelum dikirim
    const payload = { ...data }
    if (payload.price_per_month) {
      payload.price_per_month = payload.price_per_month.toString().replace(/\D/g, '')
    }
    
    mutation.mutate(payload)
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

  const StockInput = ({ label, name }) => {
    const { onChange, ref, value, ...rest } = register(name)
    const currentVal = Number(watch(name)) || 0

    const handleIncrement = () => {
      setValue(name, currentVal + 1, { shouldValidate: true })
    }

    const handleDecrement = () => {
      if (currentVal > (room?.stock || 0)) { // Hanya bisa kurangi jika nilainya lebih besar dari stok lama
        setValue(name, currentVal - 1, { shouldValidate: true })
      } else {
        toast.error('Stok tidak dapat dikurangi secara manual di bawah batas awal.')
      }
    }

    return (
      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
          {label}
        </label>
        <div className="flex items-center">
          <button type="button" onClick={handleDecrement} className="px-4 py-2.5 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-l-lg hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none">
            -
          </button>
          <input
            {...rest}
            ref={ref}
            onChange={onChange}
            type="number"
            min={room?.stock || 0}
            className="w-full text-center px-3 py-2.5 border-y border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none"
          />
          <button type="button" onClick={handleIncrement} className="px-4 py-2.5 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-r-lg hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none">
            +
          </button>
          {isEdit && currentVal > (room?.stock || 0) && (
            <button 
              type="button" 
              onClick={handleSubmit(onSubmit)} 
              disabled={mutation.isPending}
              className="ml-3 px-4 py-2 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200 font-medium text-sm rounded-lg whitespace-nowrap transition-colors disabled:opacity-60 disabled:cursor-wait"
            >
              {mutation.isPending ? 'Menyimpan...' : 'Simpan & Tambah Unit'}
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {isEdit && currentVal > (room?.stock || 0) 
            ? "Klik tombol di atas untuk langsung membuat unit kamar."
            : "Ubah angka lalu Simpan Kamar untuk membuat unit otomatis."}
        </p>
        {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
      </div>
    )
  }

  const PriceInput = ({ label, name, req }) => {
    const { onChange, ...rest } = register(name, { required: req ? 'Wajib diisi' : false })
    
    return (
      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
          {label} {req && <span className="text-red-500">*</span>}
        </label>
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-500 text-sm">Rp</span>
          <input
            type="text"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            onChange={(e) => {
              // Hapus semua karakter non-digit
              let val = e.target.value.replace(/\D/g, '')
              // Format pakai titik
              const formatted = val.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
              e.target.value = formatted // Tampilkan kembali di UI
              onChange(e) // Kirim event yang sama ke RHF
            }}
            {...rest}
          />
        </div>
        {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
      </div>
    )
  }

  return (
    <AdminLayout title={isEdit ? 'Edit Kamar' : 'Tambah Kamar'}>
      <div className="max-w-4xl space-y-6">
        <button onClick={() => navigate('/admin/rooms')} className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900">
          <ChevronLeft size={16} /> Kembali
        </button>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEdit ? 'Edit Kamar' : 'Tambah Kamar Baru'}</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Pilih Kos</h2>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Kos <span className="text-red-500">*</span></label>
              <select {...register('kos_id', { required: 'Wajib dipilih' })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">-- Pilih Kos --</option>
                {kosList?.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
              {errors.kos_id && <p className="text-red-500 text-xs mt-1">{errors.kos_id.message}</p>}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Informasi Kamar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputRow label="Nama Kamar" name="name" req />
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Tipe Kamar <span className="text-red-500">*</span></label>
                <select {...register('type', { required: 'Wajib dipilih' })}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">-- Pilih Tipe --</option>
                  <option value="standar">Standar</option>
                  <option value="deluxe">Deluxe</option>
                  <option value="vip">VIP</option>
                </select>
                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
              </div>
              <PriceInput label="Harga per Bulan" name="price_per_month" req />
              <StockInput label="Stok / Jumlah Kamar (Otomatis buat unit baru)" name="stock" />
              <InputRow label="Ukuran Kamar (m²)" name="size_sqm" type="number" />
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Deskripsi Kamar</label>
              <textarea {...register('description')} rows={3}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Fasilitas Dalam Kamar (Tekan Enter)</label>
              <TagInput value={facilities} onChange={setFacilities} placeholder="Contoh: AC, Kasur, Lemari..." />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Foto & Galeri Kamar</h2>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                Thumbnail Kamar {!isEdit && <span className="text-red-500">*</span>}
              </label>
              {isEdit && room?.thumbnail && !thumbnail && (
                <div className="mb-2"><img src={room.thumbnail} alt="Current" className="h-32 rounded-lg object-cover" /></div>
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

          {isEdit && <RoomUnitsPanel roomId={id} />}

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => navigate('/admin/rooms')} className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg">Batal</button>
            <button type="submit" disabled={mutation.isPending} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg">
              {mutation.isPending ? 'Menyimpan...' : 'Simpan Kamar'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}

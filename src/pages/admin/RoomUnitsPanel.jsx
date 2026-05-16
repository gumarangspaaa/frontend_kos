import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2, X, Check, ImagePlus, Loader2 } from 'lucide-react'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'
import ConfirmModal from '../../components/ui/ConfirmModal'

const EMPTY_FORM = {
  id: null, unit_number: '', name: '', floor: '', status: 'available', notes: '', thumbnail: null
}

export default function RoomUnitsPanel({ roomId }) {
  const queryClient  = useQueryClient()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [deleteId, setDeleteId]     = useState(null)
  const [formData, setFormData]     = useState(EMPTY_FORM)
  const [previewUrl, setPreviewUrl] = useState(null)  // preview foto yang dipilih
  const fileRef = useRef(null)

  const { data: units, isLoading } = useQuery({
    queryKey: ['admin-room-units', roomId],
    queryFn:  () => api.get(`/admin/rooms/${roomId}/units`).then(r => r.data.data),
  })

  /* ─── Simpan (create / update) ─── */
  const saveMutation = useMutation({
    mutationFn: (data) => {
      // Gunakan FormData karena ada file
      const fd = new FormData()
      fd.append('unit_number', data.unit_number)
      fd.append('name',        data.name   || '')
      fd.append('floor',       data.floor  || '')
      fd.append('status',      data.status)
      fd.append('notes',       data.notes  || '')
      if (data.thumbnail instanceof File) {
        fd.append('thumbnail', data.thumbnail)
      }

      if (data.id) {
        fd.append('_method', 'PUT') // Laravel method spoofing
        return api.post(`/admin/rooms/${roomId}/units/${data.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      }
      return api.post(`/admin/rooms/${roomId}/units`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },
    onSuccess: () => {
      toast.success(formData.id ? 'Unit diperbarui' : 'Unit ditambahkan')
      queryClient.invalidateQueries(['admin-room-units', roomId])
      queryClient.invalidateQueries(['admin-room-detail', roomId])
      closeForm()
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Terjadi kesalahan'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/rooms/${roomId}/units/${id}`),
    onSuccess: () => {
      toast.success('Unit dihapus')
      queryClient.invalidateQueries(['admin-room-units', roomId])
      queryClient.invalidateQueries(['admin-room-detail', roomId])
      setDeleteId(null)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal menghapus unit'),
  })

  const handleEdit = (unit) => {
    setFormData({ ...unit, thumbnail: null }) // reset file input, tapi simpan data lain
    setPreviewUrl(unit.thumbnail || null)     // tampilkan foto existing
    setIsFormOpen(true)
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFormData(prev => ({ ...prev, thumbnail: file }))
    setPreviewUrl(URL.createObjectURL(file))
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setFormData(EMPTY_FORM)
    setPreviewUrl(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const statusColors  = {
    available:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    occupied:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    maintenance: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  }
  const statusLabels  = { available: 'Tersedia', occupied: 'Terisi', maintenance: 'Maintenance' }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Daftar Unit Kamar</h2>
          <p className="text-xs text-gray-500 mt-0.5">Kelola unit, nomor, dan foto tiap kamar.</p>
        </div>
        <button type="button" onClick={() => { setFormData(EMPTY_FORM); setPreviewUrl(null); setIsFormOpen(true) }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg text-sm font-medium transition-colors">
          <Plus size={16} /> Tambah Unit
        </button>
      </div>

      {/* ── Form Tambah / Edit ── */}
      {isFormOpen && (
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-sm text-gray-800 dark:text-gray-200">
              {formData.id ? 'Edit Unit' : 'Tambah Unit Baru'}
            </h3>
            <button type="button" onClick={closeForm} className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          </div>

          {/* Foto Unit */}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-2">
              Foto Kamar <span className="text-gray-400">(opsional)</span>
            </label>
            <div className="flex items-start gap-4">
              {/* Preview */}
              <div
                onClick={() => fileRef.current?.click()}
                className="w-32 h-24 rounded-xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 flex-shrink-0 cursor-pointer hover:border-emerald-400 transition-colors relative group"
              >
                {previewUrl ? (
                  <>
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <ImagePlus size={20} className="text-white" />
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-gray-400">
                    <ImagePlus size={22} />
                    <span className="text-xs">Upload Foto</span>
                  </div>
                )}
              </div>

              <div className="flex-1 text-xs text-gray-500 dark:text-gray-400 space-y-1 pt-1">
                <p>• Format: JPG, PNG, atau WebP</p>
                <p>• Maks. 2 MB</p>
                <p>• Tiap unit bisa punya foto berbeda</p>
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="mt-2 px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-xs hover:bg-gray-50 transition-colors">
                  Pilih Foto
                </button>
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpg,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                Nomor/Kode Unit <span className="text-red-400">*</span>
              </label>
              <input
                value={formData.unit_number}
                onChange={e => setFormData(p => ({ ...p, unit_number: e.target.value }))}
                className="w-full px-2 py-1.5 rounded text-sm border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Cth: 101, A2, VIP-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">Nama (Opsional)</label>
              <input
                value={formData.name || ''}
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                className="w-full px-2 py-1.5 rounded text-sm border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Cth: Kamar Pojok"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">Lantai</label>
              <input
                value={formData.floor || ''}
                onChange={e => setFormData(p => ({ ...p, floor: e.target.value }))}
                className="w-full px-2 py-1.5 rounded text-sm border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Cth: Lantai 1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">Status</label>
              <select
                value={formData.status}
                onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}
                className="w-full px-2 py-1.5 rounded text-sm border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="available">Tersedia</option>
                <option value="occupied">Terisi</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">Catatan</label>
              <input
                value={formData.notes || ''}
                onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))}
                className="w-full px-2 py-1.5 rounded text-sm border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Cth: Dekat tangga, ada jendela besar..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => saveMutation.mutate(formData)}
              disabled={saveMutation.isPending || !formData.unit_number}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
            >
              {saveMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              Simpan
            </button>
          </div>
        </div>
      )}

      {/* ── Tabel Unit ── */}
      {isLoading ? (
        <div className="text-center py-4 text-sm text-gray-500">Memuat unit...</div>
      ) : !units?.length ? (
        <div className="text-center py-6 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-sm text-gray-500">
          Belum ada unit. Stok kamar dihitung dari jumlah unit di sini.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-gray-200">
              <tr>
                <th className="px-4 py-3 font-medium">Foto</th>
                <th className="px-4 py-3 font-medium">Unit</th>
                <th className="px-4 py-3 font-medium">Nama / Lantai</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {units?.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    {u.thumbnail ? (
                      <img src={u.thumbnail} alt={u.unit_number}
                        className="w-12 h-10 object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
                    ) : (
                      <div className="w-12 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center">
                        <ImagePlus size={14} className="text-gray-400" />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-900 dark:text-gray-100">{u.unit_number}</td>
                  <td className="px-4 py-3">
                    {u.name && <div className="text-gray-900 dark:text-gray-100">{u.name}</div>}
                    <div className="text-xs text-gray-500">{u.floor || '—'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[u.status]}`}>
                      {statusLabels[u.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => handleEdit(u)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg">
                        <Edit size={16} />
                      </button>
                      <button type="button" onClick={() => setDeleteId(u.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Hapus Unit"
        message="Yakin ingin menghapus unit ini? Unit tidak dapat dihapus jika ada pesanan aktif."
      />
    </div>
  )
}

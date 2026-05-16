import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight, MapPin, Eye } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import ConfirmModal from '../../components/ui/ConfirmModal'
import StatusBadge from '../../components/ui/StatusBadge'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'

export default function AdminKosPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deleteId, setDeleteId] = useState(null)
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-kos', page],
    queryFn: () => api.get('/admin/kos', { params: { page } }).then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/kos/${id}`),
    onSuccess: () => { toast.success('Kos berhasil dihapus'); queryClient.invalidateQueries(['admin-kos']); setDeleteId(null) },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal menghapus'),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => api.patch(`/admin/kos/${id}/toggle-active`),
    onSuccess: () => { toast.success('Status kos diperbarui'); queryClient.invalidateQueries(['admin-kos']) },
  })

  const typeColors = { putra: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', putri: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400', campur: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' }

  return (
    <AdminLayout title="Kelola Kos">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Kelola Kos</h1>
          <button onClick={() => navigate('/admin/kos/create')}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={16} /> Tambah Kos
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Foto', 'Nama & Lokasi', 'Tipe', 'Maps', 'Kamar', 'Status', 'Aksi'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                      {Array.from({ length: 7 }).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></td>)}
                    </tr>
                  ))
                ) : data?.data?.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">Belum ada kos</td></tr>
                ) : data?.data?.map((kos) => (
                  <tr key={kos.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <img src={kos.thumbnail || `https://picsum.photos/seed/${kos.id}/80/60`} alt={kos.name}
                        className="w-16 h-12 rounded-lg object-cover" />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{kos.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <MapPin size={10} /> {kos.district}, {kos.city}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[kos.type]}`}>
                        {kos.type?.charAt(0).toUpperCase() + kos.type?.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {kos.maps_url ? (
                        <a href={kos.maps_url} target="_blank" rel="noopener noreferrer"
                          className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 text-xs">
                          <MapPin size={12} /> Buka Maps
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{kos.rooms_count}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleMutation.mutate(kos.id)}
                        className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg transition-colors ${kos.is_active ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 hover:bg-emerald-200' : 'text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'}`}>
                        {kos.is_active ? <><ToggleRight size={14} /> Aktif</> : <><ToggleLeft size={14} /> Nonaktif</>}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => navigate(`/kos/${kos.slug}`)} className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors" title="Lihat">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => navigate(`/admin/kos/${kos.id}/edit`)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => setDeleteId(kos.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Hapus">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data?.meta?.last_page > 1 && (
            <div className="p-4 flex justify-center gap-2 border-t border-gray-100 dark:border-gray-800">
              {Array.from({ length: data.meta.last_page }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm ${p === page ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending} title="Hapus Kos?" message="Semua data kamar dan gambar terkait akan ikut dihapus."
        confirmText="Ya, Hapus" confirmColor="red"
      />
    </AdminLayout>
  )
}

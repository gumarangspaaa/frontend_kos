import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit, Trash2, Home } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import ConfirmModal from '../../components/ui/ConfirmModal'
import api from '../../lib/axiosConfig'
import { formatRupiah } from '../../lib/utils'
import toast from 'react-hot-toast'

export default function AdminRoomsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deleteId, setDeleteId] = useState(null)
  const [kosId, setKosId] = useState('')
  const [page, setPage] = useState(1)

  const { data: kosList } = useQuery({
    queryKey: ['admin-kos-list-all'],
    queryFn: () => api.get('/admin/kos', { params: { per_page: 100 } }).then((r) => r.data.data),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-rooms', page, kosId],
    queryFn: () => api.get('/admin/rooms', { params: { page, kos_id: kosId || undefined } }).then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/rooms/${id}`),
    onSuccess: () => { toast.success('Kamar dihapus'); queryClient.invalidateQueries(['admin-rooms']); setDeleteId(null) },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal menghapus'),
  })

  const typeLabels = { standar: 'Standar', deluxe: 'Deluxe', vip: 'VIP' }
  const typeColors = { standar: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', deluxe: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', vip: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' }

  return (
    <AdminLayout title="Kelola Kamar">
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Kelola Kamar</h1>
          <div className="flex items-center gap-3">
            <select value={kosId} onChange={(e) => { setKosId(e.target.value); setPage(1) }}
              className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="">Semua Kos</option>
              {kosList?.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
            <button onClick={() => navigate('/admin/rooms/create')}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
              <Plus size={16} /> Tambah Kamar
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Foto', 'Kamar & Kos', 'Tipe', 'Harga', 'Stok', 'Aksi'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                      {Array.from({ length: 6 }).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></td>)}
                    </tr>
                  ))
                ) : data?.data?.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400">Belum ada kamar</td></tr>
                ) : data?.data?.map((room) => (
                  <tr key={room.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <img src={room.thumbnail || `https://picsum.photos/seed/room${room.id}/80/60`} alt={room.name}
                        className="w-16 h-12 rounded-lg object-cover" />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{room.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Home size={10} /> {room.kos?.name || 'Unknown Kos'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[room.type]}`}>
                        {typeLabels[room.type]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-medium">{formatRupiah(room.price_per_month)}</td>
                    <td className="px-4 py-3">
                      <span className={`font-bold ${room.stock === 0 ? 'text-red-500' : room.stock <= 2 ? 'text-orange-500' : 'text-emerald-500'}`}>
                        {room.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => navigate(`/admin/rooms/${room.id}/edit`)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => setDeleteId(room.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Hapus">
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
        isLoading={deleteMutation.isPending} title="Hapus Kamar?" message="Kamar dan fotonya akan dihapus. Lanjutkan?"
        confirmText="Ya, Hapus" confirmColor="red"
      />
    </AdminLayout>
  )
}

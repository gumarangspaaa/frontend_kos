import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Edit, Trash2, X, Building } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import ConfirmModal from '../../components/ui/ConfirmModal'
import api from '../../lib/axiosConfig'
import toast from 'react-hot-toast'

const schema = z.object({
  kos_id: z.string().min(1, 'Pilih Kos'),
  bank_name: z.string().min(2, 'Nama Bank wajib diisi'),
  account_number: z.string().min(5, 'Nomor rekening tidak valid'),
  account_holder: z.string().min(3, 'Nama pemilik wajib diisi'),
})

export default function AdminBankAccountsPage() {
  const queryClient = useQueryClient()
  const [deleteId, setDeleteId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState(null)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const { data: kosList } = useQuery({
    queryKey: ['admin-kos-list-all'],
    queryFn: () => api.get('/admin/kos', { params: { per_page: 100 } }).then((r) => r.data.data),
  })

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['admin-bank-accounts'],
    queryFn: () => api.get('/admin/bank-accounts').then((r) => r.data.data),
  })

  const openModal = (acc = null) => {
    if (acc) {
      setEditId(acc.id)
      setValue('kos_id', acc.kos_id)
      setValue('bank_name', acc.bank_name)
      setValue('account_number', acc.account_number)
      setValue('account_holder', acc.account_holder)
    } else {
      setEditId(null)
      reset()
    }
    setShowModal(true)
  }

  const mutation = useMutation({
    mutationFn: (data) => editId ? api.put(`/admin/bank-accounts/${editId}`, data) : api.post('/admin/bank-accounts', data),
    onSuccess: () => {
      toast.success(editId ? 'Rekening diperbarui' : 'Rekening ditambahkan')
      queryClient.invalidateQueries(['admin-bank-accounts'])
      setShowModal(false)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal menyimpan rekening'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/bank-accounts/${id}`),
    onSuccess: () => { toast.success('Rekening dihapus'); queryClient.invalidateQueries(['admin-bank-accounts']); setDeleteId(null) },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal menghapus'),
  })

  return (
    <AdminLayout title="Rekening Bank">
      <div className="space-y-4 max-w-5xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Rekening Transfer</h1>
          <button onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
            <Plus size={16} /> Tambah Rekening
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Bank', 'No. Rekening', 'Atas Nama', 'Terkait Kos', 'Aksi'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center">Memuat...</td></tr>
                ) : accounts?.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">Belum ada rekening</td></tr>
                ) : accounts?.map((acc) => (
                  <tr key={acc.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">{acc.bank_name}</td>
                    <td className="px-4 py-3 font-mono text-gray-600 dark:text-gray-400">{acc.account_number}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{acc.account_holder}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-lg w-fit">
                        <Building size={12} /> {acc.kos?.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openModal(acc)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => setDeleteId(acc.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md overflow-hidden shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-gray-100">{editId ? 'Edit Rekening' : 'Tambah Rekening'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-4">
              <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Pilih Kos <span className="text-red-500">*</span></label>
                  <select {...register('kos_id')} className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">-- Pilih Kos --</option>
                    {kosList?.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
                  </select>
                  {errors.kos_id && <p className="text-red-500 text-xs mt-1">{errors.kos_id.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Nama Bank</label>
                  <input {...register('bank_name')} placeholder="BCA / Mandiri / BNI" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  {errors.bank_name && <p className="text-red-500 text-xs mt-1">{errors.bank_name.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Nomor Rekening</label>
                  <input {...register('account_number')} type="number" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  {errors.account_number && <p className="text-red-500 text-xs mt-1">{errors.account_number.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Atas Nama</label>
                  <input {...register('account_holder')} className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  {errors.account_holder && <p className="text-red-500 text-xs mt-1">{errors.account_holder.message}</p>}
                </div>
                <div className="pt-2">
                  <button type="submit" disabled={mutation.isPending} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg">
                    {mutation.isPending ? 'Menyimpan...' : 'Simpan Rekening'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteMutation.mutate(deleteId)}
        isLoading={deleteMutation.isPending} title="Hapus Rekening?" message="Penyewa tidak bisa lagi transfer ke rekening ini." confirmText="Ya, Hapus" confirmColor="red"
      />
    </AdminLayout>
  )
}

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontal, X, Filter } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import KosCard from '../../components/kos/KosCard'
import api from '../../lib/axiosConfig'

const FACILITIES = ['WiFi', 'AC', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Parkir Motor', 'Parkir Mobil', 'Laundry', 'Furnished', 'Kasur', 'Lemari', 'Meja Belajar', 'TV', 'Kulkas']

function FilterSidebar({ filters, setFilters, onApply, onReset }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-5">
      <h3 className="font-semibold text-gray-900 dark:text-gray-100">Filter</h3>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Tipe Kos</label>
        {['', 'putra', 'putri', 'campur'].map((t) => (
          <label key={t} className="flex items-center gap-2 py-1 cursor-pointer">
            <input type="radio" name="type" value={t} checked={filters.type === t}
              onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
              className="text-emerald-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {t === '' ? 'Semua' : t.charAt(0).toUpperCase() + t.slice(1)}
            </span>
          </label>
        ))}
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
          Harga/Bulan: Rp {filters.min_price.toLocaleString('id-ID')} - Rp {filters.max_price.toLocaleString('id-ID')}
        </label>
        <input type="range" min={0} max={5000000} step={100000} value={filters.max_price}
          onChange={(e) => setFilters((f) => ({ ...f, max_price: Number(e.target.value) }))}
          className="w-full accent-emerald-600" />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Fasilitas</label>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {FACILITIES.map((fac) => (
            <label key={fac} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={filters.facilities.includes(fac)}
                onChange={() => setFilters((f) => ({
                  ...f,
                  facilities: f.facilities.includes(fac)
                    ? f.facilities.filter((x) => x !== fac)
                    : [...f.facilities, fac],
                }))}
                className="text-emerald-600 rounded" />
              <span className="text-sm text-gray-700 dark:text-gray-300">{fac}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={onApply}
          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
          Terapkan
        </button>
        <button onClick={onReset}
          className="flex-1 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Reset
        </button>
      </div>
    </div>
  )
}

export default function KosListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState('latest')
  const [mobileFilter, setMobileFilter] = useState(false)
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    type: searchParams.get('type') || '',
    min_price: 0,
    max_price: 5000000,
    facilities: [],
  })

  const buildParams = useCallback(() => {
    const p = { page, sort, per_page: 12 }
    if (filters.city) p.city = filters.city
    if (filters.type) p.type = filters.type
    if (filters.min_price > 0) p.min_price = filters.min_price
    if (filters.max_price < 5000000) p.max_price = filters.max_price
    if (filters.facilities.length) p.facilities = filters.facilities.join(',')
    return p
  }, [filters, page, sort])

  const { data, isLoading } = useQuery({
    queryKey: ['kos-list', filters, page, sort],
    queryFn: () => api.get('/kos', { params: buildParams() }).then((r) => r.data),
    keepPreviousData: true,
  })

  const handleApply = () => {
    setPage(1)
    setMobileFilter(false)
  }

  const handleReset = () => {
    setFilters({ city: '', type: '', min_price: 0, max_price: 5000000, facilities: [] })
    setPage(1)
  }

  return (
    <Layout>
      <div className="bg-emerald-700 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white mb-1">Cari Kos</h1>
          {filters.city && <p className="text-emerald-200">Menampilkan kos di <strong>{filters.city}</strong></p>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mobile filter button */}
        <div className="flex items-center justify-between mb-4 lg:hidden">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {data?.meta?.total ?? '...'} kos ditemukan
          </p>
          <button onClick={() => setMobileFilter(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300">
            <Filter size={16} /> Filter
          </button>
        </div>

        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <FilterSidebar filters={filters} setFilters={setFilters} onApply={handleApply} onReset={handleReset} />
          </aside>

          {/* Main content */}
          <div className="flex-1">
            {/* Sort + count */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Ditemukan <strong>{data?.meta?.total ?? '...'}</strong> kos
                {filters.city ? ` di ${filters.city}` : ''}
              </p>
              <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1) }}
                className="px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none">
                <option value="latest">Terbaru</option>
                <option value="popular">Terpopuler</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
              </select>
            </div>

            {/* Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 h-64 animate-pulse" />
                ))}
              </div>
            ) : data?.data?.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-4xl mb-4">🏚️</p>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Kos tidak ditemukan</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Coba ubah filter atau kota pencarian</p>
                <button onClick={handleReset} className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm">
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.data?.map((kos) => <KosCard key={kos.id} kos={kos} />)}
              </div>
            )}

            {/* Pagination */}
            {data?.meta?.last_page > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: data.meta.last_page }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                      p === page
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFilter(false)} />
          <div className="relative ml-auto w-80 h-full bg-white dark:bg-gray-900 overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Filter</h3>
              <button onClick={() => setMobileFilter(false)}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <FilterSidebar filters={filters} setFilters={setFilters} onApply={handleApply} onReset={handleReset} />
          </div>
        </div>
      )}
    </Layout>
  )
}

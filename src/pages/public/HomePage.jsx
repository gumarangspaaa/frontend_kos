import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Users, Home, Star, Shield, CheckCircle, Camera, Clock, Upload } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import SearchBar from '../../components/kos/SearchBar'
import KosCard from '../../components/kos/KosCard'
import api from '../../lib/axiosConfig'
import { formatRupiah } from '../../lib/utils'

const cityData = [
  { name: 'Jakarta', gradient: 'from-blue-500 to-blue-700', seed: 'jakarta' },
  { name: 'Bandung', gradient: 'from-purple-500 to-purple-700', seed: 'bandung' },
  { name: 'Yogyakarta', gradient: 'from-orange-500 to-orange-700', seed: 'jogja' },
  { name: 'Surabaya', gradient: 'from-red-500 to-red-700', seed: 'surabaya' },
  { name: 'Malang', gradient: 'from-emerald-500 to-emerald-700', seed: 'malang' },
  { name: 'Semarang', gradient: 'from-cyan-500 to-cyan-700', seed: 'semarang' },
  { name: 'Medan', gradient: 'from-pink-500 to-pink-700', seed: 'medan' },
  { name: 'Makassar', gradient: 'from-indigo-500 to-indigo-700', seed: 'makassar' },
  { name: 'Bali', gradient: 'from-yellow-500 to-yellow-600', seed: 'bali' },
  { name: 'Bogor', gradient: 'from-teal-500 to-teal-700', seed: 'bogor' },
]

const steps = [
  { icon: Search, step: 1, title: 'Cari Kos', desc: 'Masukkan kota dan filter yang sesuai kebutuhanmu' },
  { icon: Home, step: 2, title: 'Pilih Kamar', desc: 'Bandingkan harga, fasilitas, dan foto kamar' },
  { icon: Upload, step: 3, title: 'Transfer & Upload', desc: 'Transfer biaya sewa dan upload bukti pembayaran' },
  { icon: CheckCircle, step: 4, title: 'Huni Kos', desc: 'Admin verifikasi dan kamu siap pindah!' },
]

const keunggulan = [
  { icon: Shield, title: 'Harga Transparan', desc: 'Tidak ada biaya tersembunyi. Harga yang tertera adalah harga final.' },
  { icon: Camera, title: 'Foto Asli', desc: 'Semua foto kamar dan kos adalah foto asli, bukan rekayasa.' },
  { icon: Clock, title: 'Proses Cepat', desc: 'Verifikasi pembayaran dalam 1x24 jam.' },
  { icon: CheckCircle, title: 'Tanpa Biaya Tambahan', desc: 'Tidak ada biaya admin atau platform. Bayar langsung ke pemilik kos.' },
]

export default function HomePage() {
  const navigate = useNavigate()

  const { data: popularKos } = useQuery({
    queryKey: ['kos', 'popular'],
    queryFn: () => api.get('/kos?per_page=8&sort=popular').then((r) => r.data.data),
    staleTime: 5 * 60 * 1000,
  })

  const { data: citiesData } = useQuery({
    queryKey: ['cities'],
    queryFn: () => api.get('/cities').then((r) => r.data.data),
    staleTime: 10 * 60 * 1000,
  })

  const getCityCount = (cityName) => {
    return citiesData?.find((c) => c.city?.toLowerCase().includes(cityName.toLowerCase()))?.kos_count || '0'
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl lg:text-6xl font-extrabold mb-4 leading-tight">
              Temukan Kos Impianmu
              <span className="block text-emerald-300">dengan Mudah</span>
            </h1>
            <p className="text-lg lg:text-xl text-emerald-100 mb-10">
              Ribuan pilihan kos nyaman di berbagai kota Indonesia. Harga transparan, foto asli, proses cepat.
            </p>
            <SearchBar className="max-w-3xl mx-auto" />
          </div>
        </div>
      </section>

      {/* Popular Kos */}
      <section className="py-16 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">🔥 Kos Populer</h2>
            <button onClick={() => navigate('/kos')} className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline">
              Lihat semua →
            </button>
          </div>
          {popularKos?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularKos.map((kos) => <KosCard key={kos.id} kos={kos} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 h-64 animate-pulse" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Kota */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-8">🏙️ Kos di Berbagai Kota</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {cityData.map((city) => (
              <button key={city.name} onClick={() => navigate(`/kos?city=${city.name}`)}
                className="relative rounded-2xl overflow-hidden h-32 group cursor-pointer">
                <div className={`absolute inset-0 bg-gradient-to-br ${city.gradient}`} />
                <img src={`https://picsum.photos/seed/${city.seed}/300/200`} alt={city.name}
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-3">
                  <span className="font-bold text-sm">{city.name}</span>
                  <span className="text-xs text-white/80">{getCityCount(city.name)} kos</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tipe Kos */}
      <section className="py-16 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-8">🏠 Temukan Berdasarkan Tipe</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { type: 'putra', emoji: '👨', color: 'from-blue-500 to-blue-600', desc: 'Khusus untuk penyewa pria. Lingkungan kondusif dan aman.' },
              { type: 'putri', emoji: '👩', color: 'from-pink-500 to-pink-600', desc: 'Khusus untuk penyewa wanita. Dijaga privasi dan keamanannya.' },
              { type: 'campur', emoji: '👥', color: 'from-purple-500 to-purple-600', desc: 'Untuk semua gender dengan area yang terpisah.' },
            ].map(({ type, emoji, color, desc }) => (
              <div key={type} className={`bg-gradient-to-br ${color} rounded-2xl p-6 text-white flex flex-col gap-3`}>
                <div className="text-4xl">{emoji}</div>
                <h3 className="text-xl font-bold capitalize">Kos {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
                <p className="text-white/80 text-sm flex-1">{desc}</p>
                <button onClick={() => navigate(`/kos?type=${type}`)}
                  className="self-start px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                  Lihat Semua →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cara Sewa */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-12">📋 Cara Sewa Kos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="text-center flex flex-col items-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center">
                    <Icon size={28} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {step}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Keunggulan */}
      <section className="py-16 bg-emerald-600 dark:bg-emerald-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white text-center mb-12">✨ Keunggulan KosKita</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {keunggulan.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white/10 hover:bg-white/20 rounded-2xl p-6 text-white transition-colors">
                <Icon size={28} className="mb-3 text-emerald-200" />
                <h3 className="font-bold mb-2">{title}</h3>
                <p className="text-emerald-100 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  )
}

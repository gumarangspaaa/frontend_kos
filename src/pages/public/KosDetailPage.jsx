import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { MapPin, Star, ExternalLink, ChevronLeft, Wifi, Wind, UtensilsCrossed, Car, Check, AlertCircle } from 'lucide-react'
import Layout from '../../components/layout/Layout'
import KamarCard from '../../components/kos/KamarCard'
import ImagePreviewModal from '../../components/ui/ImagePreviewModal'
import api from '../../lib/axiosConfig'
import { formatRupiah, formatDate } from '../../lib/utils'

const typeConfig = {
  putra: { label: 'Kos Putra', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  putri: { label: 'Kos Putri', color: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' },
  campur: { label: 'Kos Campur', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
}

export default function KosDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const roomsRef = useRef(null)
  const [selectedImg, setSelectedImg] = useState(null)
  const [selectedDuration, setSelectedDuration] = useState(1)

  const { data, isLoading, error } = useQuery({
    queryKey: ['kos', slug],
    queryFn: () => api.get(`/kos/${slug}`).then((r) => r.data.data),
  })

  const { data: reviewsData } = useQuery({
    queryKey: ['kos-reviews', slug],
    queryFn: () => api.get(`/kos/${slug}/reviews`).then((r) => r.data),
    enabled: !!slug,
  })

  if (isLoading) return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin text-4xl mb-4">🔄</div>
        <p className="text-gray-500">Memuat detail kos...</p>
      </div>
    </Layout>
  )

  if (error || !data) return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-4xl mb-4">❌</p>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Kos tidak ditemukan</h2>
        <button onClick={() => navigate('/kos')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm">
          Kembali ke Daftar Kos
        </button>
      </div>
    </Layout>
  )

  const allImages = [
    ...(data.thumbnail ? [{ url: data.thumbnail }] : []),
    ...(data.images || []),
  ]

  const typeInfo = typeConfig[data.type] || {}
  const minPrice = data.rooms?.reduce((min, r) => Math.min(min, r.price_per_month), Infinity) || 0

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 mb-6 transition-colors">
          <ChevronLeft size={16} /> Kembali
        </button>

        {/* Gallery */}
        <div className="grid grid-cols-4 gap-2 h-80 lg:h-96 rounded-2xl overflow-hidden mb-8">
          <div className="col-span-3 cursor-pointer" onClick={() => setSelectedImg(allImages[0]?.url)}>
            <img src={allImages[0]?.url || `https://picsum.photos/seed/${data.id}/800/600`} alt={data.name}
              className="w-full h-full object-cover hover:brightness-90 transition" />
          </div>
          <div className="grid grid-rows-2 gap-2">
            {allImages.slice(1, 5).map((img, i) => (
              <div key={i} className="cursor-pointer overflow-hidden relative" onClick={() => setSelectedImg(img.url)}>
                <img src={img.url} alt={`${data.name} ${i + 2}`}
                  className="w-full h-full object-cover hover:brightness-90 transition" />
                {i === 3 && allImages.length > 5 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold">
                    +{allImages.length - 5}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Title & info */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left */}
          <div className="flex-1">
            <div className="flex items-start gap-3 flex-wrap mb-4">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100 flex-1">{data.name}</h1>
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${typeInfo.color}`}>{typeInfo.label}</span>
            </div>

            <div className="flex items-center gap-4 flex-wrap mb-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <MapPin size={15} className="text-emerald-500" />
                {data.address}, {data.district}, {data.city}
              </div>
              {data.rating > 0 && (
                <div className="flex items-center gap-1">
                  <Star size={15} className="text-yellow-500 fill-yellow-500" />
                  <span className="font-medium text-gray-900 dark:text-gray-100">{data.rating}</span>
                  <span>({data.reviews_count} ulasan)</span>
                </div>
              )}
            </div>

            {/* Google Maps link */}
            {data.maps_url && (
              <a href={data.maps_url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 hover:underline mb-6">
                <ExternalLink size={14} /> Buka di Google Maps
              </a>
            )}

            {/* Description */}
            {data.description && (
              <div className="mb-6">
                <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Deskripsi</h2>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">{data.description}</p>
              </div>
            )}

            {/* Rules */}
            {data.rules?.length > 0 && (
              <div className="mb-6">
                <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">📋 Peraturan Kos</h2>
                <ul className="space-y-2">
                  {data.rules.map((rule, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <AlertCircle size={14} className="text-orange-500 mt-0.5 flex-shrink-0" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Facilities */}
            {data.facilities?.length > 0 && (
              <div className="mb-6">
                <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">✅ Fasilitas Bersama</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {data.facilities.map((fac) => (
                    <div key={fac.id} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                      <Check size={14} className="text-emerald-500" />
                      {fac.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sticky card */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-24 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
              <p className="text-sm text-gray-500 dark:text-gray-400">Harga mulai dari</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {formatRupiah(minPrice)}
              </p>
              <p className="text-sm text-gray-400 mb-4">per bulan</p>

              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Pilih Durasi Sewa</p>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 3, 6, 12].map((m) => (
                    <button key={m} onClick={() => setSelectedDuration(m)}
                      className={`py-2 text-sm rounded-lg font-medium transition-colors ${
                        selectedDuration === m
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                      }`}>
                      {m}bln
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => roomsRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors">
                Lihat Kamar Tersedia
              </button>

              {/* Bank accounts */}
              {data.bank_accounts?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Rekening Transfer:</p>
                  {data.bank_accounts.map((bank) => (
                    <div key={bank.id} className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      <span className="font-medium">{bank.bank_name}</span> — {bank.account_number} a/n {bank.account_holder}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Rooms section */}
        <div ref={roomsRef} className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">🛏️ Pilih Kamar</h2>
          {data.rooms?.length > 0 ? (
            <div className="space-y-4">
            {data.rooms.map((room) => <KamarCard key={room.id} room={room} kosType={data.type} />)}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">Tidak ada kamar tersedia saat ini.</p>
          )}
        </div>

        {/* Reviews */}
        <div className="mt-12">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">⭐ Ulasan Penyewa</h2>
            {reviewsData?.average_rating > 0 && (
              <div className="flex items-center gap-1">
                <Star size={18} className="text-yellow-500 fill-yellow-500" />
                <span className="font-bold text-gray-900 dark:text-gray-100">{reviewsData.average_rating}</span>
                <span className="text-gray-500 dark:text-gray-400 text-sm">({reviewsData.meta?.total} ulasan)</span>
              </div>
            )}
          </div>

          {reviewsData?.data?.length > 0 ? (
            <div className="space-y-4">
              {reviewsData.data.slice(0, 5).map((review) => (
                <div key={review.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                      {review.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-gray-100">{review.user?.name}</p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={12} className={i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'} />
                        ))}
                        <span className="text-xs text-gray-400 ml-1">{review.created_at}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-sm">Belum ada ulasan untuk kos ini.</p>
          )}
        </div>
      </div>

      <ImagePreviewModal isOpen={!!selectedImg} src={selectedImg} onClose={() => setSelectedImg(null)} />
    </Layout>
  )
}

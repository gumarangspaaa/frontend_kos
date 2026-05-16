import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  X, Layers, StickyNote, CheckCircle, ChevronLeft, ChevronRight,
  Home, Hash, ArrowLeft, MapPin, Maximize2
} from 'lucide-react'
import { formatRupiah } from '../../lib/utils'

/**
 * Modal 2 langkah:
 * 1. Daftar unit (list view)
 * 2. Detail unit + konfirmasi (detail view)
 */
export default function UnitSelectionModal({ isOpen, onClose, room, onSelect, onSelectNoUnit }) {
  const [activeImg, setActiveImg]       = useState(0)
  const [selectedUnit, setSelectedUnit] = useState(null) // null = list view, object = detail view

  useEffect(() => {
    if (isOpen) { setActiveImg(0); setSelectedUnit(null) }
  }, [isOpen])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen || !room) return null

  // Gambar kamar — pakai gambar room, fallback ke thumbnail / picsum
  const images = (() => {
    const roomImgs = room.images?.length ? room.images : []
    const thumb    = room.thumbnail || `https://picsum.photos/seed/room${room.id}/800/500`
    // Normalize: bisa string URL atau {url:...}
    const normalize = (img) => (typeof img === 'string' ? img : img?.url || img?.image_path || thumb)
    const all = roomImgs.map(normalize)
    if (!all.length) all.push(thumb)
    return all
  })()

  const rawAvailableUnits = room.available_units ?? []
  // Hindari inkonsistensi: jika stok aktif (berdasar hitungan booking) lebih sedikit dari unit fisik yang tersedia
  // (misal karena ada data legacy booking tanpa unit), kita potong jumlah unit yang bisa dipilih.
  const maxAvailableStock = room.available_stock ?? rawAvailableUnits.length
  const availableUnits = rawAvailableUnits.slice(0, maxAvailableStock)
  const hasRealUnits   = availableUnits.length > 0

  const typeLabel = { standar: 'Standar', deluxe: 'Deluxe', vip: 'VIP' }[room.type] ?? room.type
  const typeColor = {
    standar: 'bg-gray-100/90 text-gray-700',
    deluxe:  'bg-blue-100/90 text-blue-700',
    vip:     'bg-yellow-100/90 text-yellow-700',
  }[room.type] ?? 'bg-gray-100/90 text-gray-700'

  // ─── Komponen Gallery ─────────────────────────────────────────────
  const Gallery = () => {
    // Saat detail view: tampilkan foto unit dulu (jika ada), lalu foto kamar
    const displayImages = (selectedUnit?.thumbnail)
      ? [selectedUnit.thumbnail, ...images]
      : images

    return (
    <div className="relative flex-shrink-0 h-52 sm:h-60 bg-gray-900 overflow-hidden">
      <img
        key={`${selectedUnit?.id ?? 'list'}-${activeImg}`}
        src={displayImages[Math.min(activeImg, displayImages.length - 1)] || images[0]}
        alt={`${room.name}`}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

      {/* Info kamar di atas foto */}
      {!selectedUnit && (
        <div className="absolute bottom-4 left-4 right-16">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-white font-bold text-xl drop-shadow">{room.name}</h2>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColor}`}>{typeLabel}</span>
          </div>
          <div className="flex items-center gap-3 mt-1 text-white/80 text-xs">
            {room.size_sqm && (
              <span className="flex items-center gap-1">
                <Maximize2 size={10} /> {room.size_sqm} m²
              </span>
            )}
            <span className="text-emerald-300 font-semibold">
              {formatRupiah(room.price_per_month)}
              <span className="font-normal text-white/70">/bulan</span>
            </span>
          </div>
        </div>
      )}

      {/* Info unit di atas foto saat detail view */}
      {selectedUnit && (
        <div className="absolute bottom-4 left-4 right-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg">
              {selectedUnit.unit_number}
            </div>
            <div>
              <p className="text-white font-bold text-base drop-shadow">
                {selectedUnit.name && selectedUnit.name !== selectedUnit.unit_number
                  ? selectedUnit.name
                  : `Unit ${selectedUnit.unit_number}`}
              </p>
              {selectedUnit.floor && (
                <p className="text-white/70 text-xs flex items-center gap-1">
                  <Layers size={10} /> {selectedUnit.floor}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigasi foto */}
      {images.length > 1 && (
        <>
          <button onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setActiveImg((i) => (i + 1) % images.length)}
            className="absolute right-12 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition">
            <ChevronRight size={16} />
          </button>
          <div className="absolute bottom-4 right-4 flex flex-col gap-1">
            {images.map((_, i) => (
              <button key={i} onClick={() => setActiveImg(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeImg ? 'bg-white scale-125' : 'bg-white/40'}`} />
            ))}
          </div>
        </>
      )}

      {/* Tombol tutup */}
      <button onClick={onClose}
        className="absolute top-3 right-3 w-8 h-8 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition">
      </button>
    </div>
    )
  }

  // ─── VIEW 1: Daftar Unit ──────────────────────────────────────────
  const ListView = () => (
    <div className="flex-1 overflow-y-auto p-5">
      {hasRealUnits ? (
        <>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base">Pilih Unit Kamar</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Klik unit untuk melihat detail sebelum memilih
              </p>
            </div>
            <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-full font-medium">
              {availableUnits.length} Tersedia
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {availableUnits.map((unit) => (
              <button
                key={unit.id}
                onClick={() => { setSelectedUnit(unit); setActiveImg(0) }}
                className="group text-left w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:border-emerald-400 dark:hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:shadow-md p-4 transition-all duration-200"
              >
                {/* Nomor unit besar */}
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 group-hover:bg-emerald-500 group-hover:border-emerald-500 group-hover:text-white flex items-center justify-center text-base font-bold text-gray-800 dark:text-gray-100 transition-all duration-200">
                  {unit.unit_number}
                </div>

                <p className="text-center text-xs font-semibold text-gray-800 dark:text-gray-100 mb-1 truncate">
                  {unit.name && unit.name !== unit.unit_number ? unit.name : `Unit ${unit.unit_number}`}
                </p>

                {unit.floor && (
                  <p className="text-center text-xs text-gray-400 dark:text-gray-500 flex items-center justify-center gap-1">
                    <Layers size={10} /> {unit.floor}
                  </p>
                )}

                <p className="text-center text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium group-hover:opacity-100 opacity-0 transition-opacity">
                  Lihat Detail →
                </p>
              </button>
            ))}
          </div>
        </>
      ) : (
        /* Tidak ada unit → lanjut booking langsung */
        <div className="text-center py-6">
          <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
            <Home size={24} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">{room.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
            Masih tersedia{' '}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {room.available_stock ?? room.stock} slot
            </span>.
          </p>
          <button onClick={onSelectNoUnit}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors">
            Lanjutkan Booking
          </button>
        </div>
      )}
    </div>
  )

  // ─── VIEW 2: Detail Unit ──────────────────────────────────────────
  const DetailView = ({ unit }) => (
    <div className="flex-1 overflow-y-auto">
      {/* Header navigasi */}
      <div className="flex items-center gap-3 px-5 pt-4 pb-2 border-b border-gray-100 dark:border-gray-800">
        <button
          onClick={() => setSelectedUnit(null)}
          className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        >
          <ArrowLeft size={16} /> Kembali ke Daftar
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Nama & badge */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {unit.name && unit.name !== unit.unit_number ? unit.name : `Unit ${unit.unit_number}`}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{room.name} · {typeLabel}</p>
            </div>
            <span className="flex-shrink-0 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold px-3 py-1.5 rounded-full">
              Tersedia
            </span>
          </div>
        </div>

        {/* Info detail */}
        <div className="grid grid-cols-2 gap-3">
          {/* Nomor unit */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
              <Hash size={18} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500">Nomor Unit</p>
              <p className="font-bold text-gray-900 dark:text-gray-100 text-lg leading-tight">{unit.unit_number}</p>
            </div>
          </div>

          {/* Lantai */}
          {unit.floor && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Layers size={18} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500">Lokasi</p>
                <p className="font-bold text-gray-900 dark:text-gray-100 leading-tight">{unit.floor}</p>
              </div>
            </div>
          )}

          {/* Ukuran */}
          {room.size_sqm && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Maximize2 size={18} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500">Ukuran</p>
                <p className="font-bold text-gray-900 dark:text-gray-100 leading-tight">{room.size_sqm} m²</p>
              </div>
            </div>
          )}

          {/* Harga */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              Rp
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500">Harga</p>
              <p className="font-bold text-emerald-600 dark:text-emerald-400 leading-tight text-sm">
                {formatRupiah(room.price_per_month)}<span className="text-gray-400 font-normal">/bln</span>
              </p>
            </div>
          </div>
        </div>

        {/* Catatan unit */}
        {unit.notes && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3">
            <StickyNote size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-0.5">Catatan Unit</p>
              <p className="text-sm text-amber-600 dark:text-amber-400">{unit.notes}</p>
            </div>
          </div>
        )}

        {/* Fasilitas */}
        {room.facilities?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Fasilitas Kamar</p>
            <div className="flex flex-wrap gap-2">
              {room.facilities.map((fac) => (
                <span key={fac.name}
                  className="flex items-center gap-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1.5 font-medium">
                  <CheckCircle size={11} className="text-emerald-500" /> {fac.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tombol konfirmasi */}
        <button
          onClick={() => onSelect(unit)}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold rounded-xl transition-all text-base shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          <CheckCircle size={20} />
          Pilih Unit {unit.unit_number}
        </button>
      </div>
    </div>
  )

  // ─── Render Modal ─────────────────────────────────────────────────
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>

      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal container */}
      <div
        className="relative w-full sm:max-w-lg max-h-[95vh] sm:max-h-[88vh] bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Gallery />

        {selectedUnit
          ? <DetailView unit={selectedUnit} />
          : <ListView />
        }
      </div>
    </div>,
    document.body
  )
}

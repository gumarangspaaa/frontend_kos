import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wifi, Wind, Bath, Bed, CheckCircle, AlertTriangle, ShieldAlert } from 'lucide-react'
import { formatRupiah } from '../../lib/utils'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'
import UnitSelectionModal from './UnitSelectionModal'

const facilityIcons = {
  'Kasur': Bed,
  'AC': Wind,
  'WiFi': Wifi,
  'Kamar Mandi Dalam': Bath,
}

function checkGenderAllowed(userGender, kosType) {
  if (!userGender || kosType === 'campur') return { allowed: true, reason: null }
  if (kosType === 'putra' && userGender === 'perempuan')
    return { allowed: false, reason: 'Kos ini khusus penyewa laki-laki' }
  if (kosType === 'putri' && userGender === 'laki-laki')
    return { allowed: false, reason: 'Kos ini khusus penyewa perempuan' }
  return { allowed: true, reason: null }
}

export default function KamarCard({ room, kosType }) {
  const { isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()
  const [showUnitModal, setShowUnitModal] = useState(false)

  const availableSlots = room.available_stock ?? room.stock
  const isLow   = availableSlots <= 2 && availableSlots > 0
  const isEmpty = availableSlots === 0

  const genderCheck = checkGenderAllowed(user?.gender, kosType || room.kos_type)
  const isBlocked   = !genderCheck.allowed

  // Buka modal terlebih dahulu sebelum navigasi
  const handleOpenModal = () => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu')
      navigate('/login')
      return
    }
    if (isBlocked) {
      toast.error(genderCheck.reason || 'Anda tidak dapat memesan kos ini')
      return
    }
    setShowUnitModal(true)
  }

  // Dipanggil dari modal ketika user memilih unit nyata
  const handleSelectUnit = (unit) => {
    setShowUnitModal(false)
    navigate(
      `/booking/${room.id}?unit_id=${unit.id}&unit_number=${encodeURIComponent(unit.unit_number)}&unit_name=${encodeURIComponent(unit.name || unit.unit_number)}`
    )
  }

  // Dipanggil dari modal ketika tidak ada unit terdaftar (Opsi A)
  const handleSelectNoUnit = () => {
    setShowUnitModal(false)
    navigate(`/booking/${room.id}`)
  }

  const typeLabel = { standar: 'Standar', deluxe: 'Deluxe', vip: 'VIP' }[room.type]
  const typeColor = {
    standar: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    deluxe:  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    vip:     'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  }[room.type]

  return (
    <>
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col sm:flex-row gap-0">
        {/* Image */}
        <div className="w-full sm:w-48 h-40 sm:h-auto flex-shrink-0">
          <img
            src={room.thumbnail || `https://picsum.photos/seed/room${room.id}/400/300`}
            alt={room.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{room.name}</h3>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColor}`}>{typeLabel}</span>
              </div>
              {room.size_sqm && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{room.size_sqm} m²</p>
              )}
            </div>

            {/* Badge ketersediaan */}
            {isEmpty ? (
              <span className="bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs px-2 py-1 rounded-full">Penuh</span>
            ) : isLow ? (
              <div className="flex items-center gap-1 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-xs px-2 py-1 rounded-full">
                <AlertTriangle size={12} />
                Sisa {availableSlots} unit!
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs px-2 py-1 rounded-full">
                {availableSlots} unit tersedia
              </div>
            )}
          </div>

          {room.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{room.description}</p>
          )}

          {/* Gender restriction warning */}
          {isAuthenticated && isBlocked && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1.5 rounded-lg">
              <ShieldAlert size={13} />
              {genderCheck.reason}
            </div>
          )}

          {/* Facilities */}
          <div className="flex flex-wrap gap-1.5">
            {(room.facilities || []).slice(0, 6).map((fac) => {
              const Icon = facilityIcons[fac.name] || CheckCircle
              return (
                <span key={fac.name} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-0.5">
                  <Icon size={11} /> {fac.name}
                </span>
              )
            })}
          </div>

          {/* Price & action */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800 mt-auto">
            <div>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold text-lg">{formatRupiah(room.price_per_month)}</span>
              <span className="text-gray-400 text-sm">/bulan</span>
            </div>

            {isEmpty ? (
              <button disabled className="px-5 py-2 bg-gray-300 dark:bg-gray-700 text-white text-sm font-semibold rounded-lg cursor-not-allowed">
                Tidak Tersedia
              </button>
            ) : isBlocked ? (
              <button disabled className="px-5 py-2 bg-red-400 dark:bg-red-700 text-white text-sm font-semibold rounded-lg opacity-80 cursor-not-allowed">
                Tidak Bisa Dipesan
              </button>
            ) : (
              /* Semua kondisi lain (ada unit / tidak ada unit) → buka modal dulu */
              <button
                onClick={handleOpenModal}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-sm font-semibold rounded-lg transition-all"
              >
                Sewa Sekarang
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal Pilih Unit */}
      <UnitSelectionModal
        isOpen={showUnitModal}
        onClose={() => setShowUnitModal(false)}
        room={room}
        onSelect={handleSelectUnit}
        onSelectNoUnit={handleSelectNoUnit}
      />
    </>
  )
}

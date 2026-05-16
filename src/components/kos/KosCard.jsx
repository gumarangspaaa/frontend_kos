import { Link } from 'react-router-dom'
import { MapPin, Wifi, Wind, UtensilsCrossed, Car } from 'lucide-react'
import { formatRupiah } from '../../lib/utils'

const typeConfig = {
  putra: { label: 'Putra', color: 'bg-blue-500' },
  putri: { label: 'Putri', color: 'bg-pink-500' },
  campur: { label: 'Campur', color: 'bg-purple-500' },
}

const facilityIcons = {
  'WiFi': Wifi,
  'AC': Wind,
  'Dapur Bersama': UtensilsCrossed,
  'Parkir Motor': Car,
}

export default function KosCard({ kos }) {
  const typeInfo = typeConfig[kos.type] || { label: kos.type, color: 'bg-gray-500' }
  const isAvailable = kos.has_available_room

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={kos.thumbnail || `https://picsum.photos/seed/${kos.id}/400/300`}
          alt={kos.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3">
          <span className={`${typeInfo.color} text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow`}>
            {typeInfo.label}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shadow ${
            isAvailable
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white'
          }`}>
            {isAvailable ? 'Tersedia' : 'Penuh'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-1 mb-1.5">
          {kos.name}
        </h3>

        <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-xs mb-3">
          <MapPin size={12} className="flex-shrink-0" />
          <span className="line-clamp-1">{kos.district}, {kos.city}</span>
        </div>

        {/* Facilities */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {(kos.facilities || []).slice(0, 4).map((fac) => {
            const Icon = facilityIcons[fac]
            return Icon ? (
              <div key={fac} title={fac}
                className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-0.5">
                <Icon size={12} />
                <span>{fac}</span>
              </div>
            ) : null
          })}
        </div>

        {/* Price & action */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100 dark:border-gray-800">
          <div>
            {kos.min_price && (
              <p className="text-emerald-600 dark:text-emerald-400 font-bold text-base">
                {formatRupiah(kos.min_price)}
              </p>
            )}
            <p className="text-xs text-gray-400">per bulan</p>
          </div>
          <Link
            to={`/kos/${kos.slug}`}
            className="px-4 py-1.5 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </div>
  )
}

import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin } from 'lucide-react'

const cities = ['Jakarta', 'Bandung', 'Yogyakarta', 'Surabaya', 'Malang', 'Semarang', 'Medan', 'Makassar', 'Bali', 'Bogor', 'Depok', 'Bekasi', 'Tangerang']

export default function SearchBar({ className = '' }) {
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const [duration, setDuration] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSugg, setShowSugg] = useState(false)
  const navigate = useNavigate()
  const ref = useRef(null)

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowSugg(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleCityChange = (val) => {
    setCity(val)
    if (val.length >= 1) {
      setSuggestions(cities.filter((c) => c.toLowerCase().includes(val.toLowerCase())))
      setShowSugg(true)
    } else {
      setShowSugg(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (city) params.set('city', city)
    if (type) params.set('type', type)
    if (duration) params.set('duration', duration)
    navigate(`/kos?${params.toString()}`)
  }

  return (
    <form onSubmit={handleSearch}
      className={`bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-3 flex flex-col sm:flex-row gap-3 ${className}`}>
      {/* City input */}
      <div ref={ref} className="relative flex-1">
        <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={city}
          onChange={(e) => handleCityChange(e.target.value)}
          onFocus={() => city && setShowSugg(true)}
          placeholder="Cari kota..."
          className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {showSugg && suggestions.length > 0 && (
          <ul className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
            {suggestions.map((c) => (
              <li key={c}
                onClick={() => { setCity(c); setShowSugg(false) }}
                className="px-4 py-2 text-sm cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-gray-700 dark:text-gray-300">
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Type */}
      <select value={type} onChange={(e) => setType(e.target.value)}
        className="px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-w-[140px]">
        <option value="">Semua Tipe</option>
        <option value="putra">Kos Putra</option>
        <option value="putri">Kos Putri</option>
        <option value="campur">Kos Campur</option>
      </select>

      {/* Duration */}
      <select value={duration} onChange={(e) => setDuration(e.target.value)}
        className="px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-w-[130px]">
        <option value="">Semua Durasi</option>
        <option value="1">1 Bulan</option>
        <option value="3">3 Bulan</option>
        <option value="6">6 Bulan</option>
        <option value="12">12 Bulan</option>
      </select>

      <button type="submit"
        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center gap-2 whitespace-nowrap">
        <Search size={16} /> Cari Kos
      </button>
    </form>
  )
}

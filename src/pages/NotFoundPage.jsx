import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, SearchX } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()
  const [countdown, setCountdown] = useState(3)

  useEffect(() => {
    if (countdown <= 0) {
      navigate(-1)
      return
    }
    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <SearchX size={48} className="text-red-500 dark:text-red-400" />
          </div>
        </div>
        
        <h1 className="text-6xl font-extrabold text-gray-900 dark:text-gray-100 mb-2">404</h1>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">Halaman Tidak Ditemukan</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan.
          <br />
          Anda akan dialihkan kembali dalam <span className="font-bold text-emerald-600 dark:text-emerald-400">{countdown}</span> detik.
        </p>

        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
        >
          <ArrowLeft size={18} />
          Kembali Sekarang
        </button>
      </div>
    </div>
  )
}

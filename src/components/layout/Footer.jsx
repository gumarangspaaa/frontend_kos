import { Link } from 'react-router-dom'
import Logo from '../ui/Logo'

export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Logo className="w-8 h-8" />
              <span className="text-xl font-bold text-white">KosKita</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Platform terpercaya untuk menemukan kos impian Anda di seluruh Indonesia. 
              Harga transparan, foto asli, proses cepat.
            </p>
            <div className="flex gap-3 mt-4">
              {['Facebook', 'Instagram', 'Twitter'].map((s) => (
                <a key={s} href="#" className="w-8 h-8 bg-gray-800 hover:bg-emerald-600 rounded-full flex items-center justify-center transition-colors text-xs font-bold">
                  {s[0]}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Layanan</h4>
            <ul className="space-y-2 text-sm">
              {[['Cari Kos', '/kos'], ['Daftar Kos', '/register'], ['Tentang Kami', '/tentang']].map(([label, to]) => (
                <li key={to}><Link to={to} className="hover:text-emerald-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Kota Populer</h4>
            <ul className="space-y-2 text-sm">
              {['Bandung', 'Yogyakarta', 'Jakarta', 'Malang', 'Surabaya'].map((kota) => (
                <li key={kota}>
                  <Link to={`/kos?city=${kota}`} className="hover:text-emerald-400 transition-colors">{kota}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} KosKita. Semua hak dilindungi.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gray-300 transition-colors">Privasi</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Syarat & Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

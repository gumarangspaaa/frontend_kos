import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ArrowLeft, CheckCircle, RotateCcw, Loader2 } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'
import api from '../../lib/axiosConfig'
import Logo from '../../components/ui/Logo'

const schema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().regex(/^\d+$/, 'Hanya angka').min(10, 'Nomor telepon minimal 10 digit'),
  occupation: z.enum(['mahasiswa', 'karyawan', 'wiraswasta', 'lainnya'], { required_error: 'Pilih pekerjaan' }),
  gender: z.enum(['laki-laki', 'perempuan'], { required_error: 'Pilih jenis kelamin' }),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  message: 'Konfirmasi password tidak cocok',
  path: ['password_confirmation'],
})

// ─── OTP Step Component ───────────────────────────────────────────────────────
function OtpStep({ email, onEditEmail }) {
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const inputRefs = useRef([])
  const { verifyOtp } = useAuthStore()
  const navigate = useNavigate()

  // Countdown timer untuk resend
  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    // Auto-focus next
    if (value && index < 5) inputRefs.current[index + 1]?.focus()
    // Auto-submit jika semua terisi
    if (newOtp.every(d => d !== '') && value) {
      handleVerify(newOtp.join(''))
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      const newOtp = pasted.split('')
      setOtp(newOtp)
      inputRefs.current[5]?.focus()
      handleVerify(pasted)
    }
  }

  const handleVerify = async (otpString) => {
    setLoading(true)
    try {
      const result = await verifyOtp(email, otpString)
      toast.success('Email berhasil diverifikasi! Selamat datang!')
      if (result.user?.role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Kode OTP tidak valid'
      toast.error(msg)
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!canResend) return
    try {
      await api.post('/auth/resend-otp', { email })
      toast.success('OTP baru telah dikirim!')
      setCountdown(60)
      setCanResend(false)
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err) {
      const wait = err.response?.data?.wait_seconds
      if (wait) {
        setCountdown(wait)
        setCanResend(false)
      }
      toast.error(err.response?.data?.message || 'Gagal mengirim ulang OTP')
    }
  }

  return (
    <div className="text-center">
      {/* Icon */}
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
          <span className="text-3xl">📧</span>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Verifikasi Email</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">
        Kode OTP dikirim ke:
      </p>
      <div className="mb-6 flex flex-col items-center">
        <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-sm">{email}</p>
        <button 
          onClick={onEditEmail} 
          className="text-xs text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline mt-1 transition-colors"
        >
          Salah ketik email? Ganti di sini
        </button>
      </div>

      {/* OTP Input */}
      <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={el => inputRefs.current[i] = el}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            disabled={loading}
            className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 transition-all
              ${digit
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100'
              }
              focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20
              disabled:opacity-50`}
          />
        ))}
      </div>

      {/* Submit button */}
      <button
        onClick={() => handleVerify(otp.join(''))}
        disabled={loading || otp.some(d => !d)}
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors mb-4 flex items-center justify-center gap-2"
      >
        {loading && <Loader2 size={16} className="animate-spin" />}
        {loading ? 'Memverifikasi...' : 'Verifikasi OTP'}
      </button>

      {/* Resend */}
      <div className="flex items-center justify-center gap-2 text-sm">
        {canResend ? (
          <button
            onClick={handleResend}
            className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
          >
            <RotateCcw size={14} /> Kirim Ulang OTP
          </button>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">
            Kirim ulang dalam <span className="font-semibold text-gray-700 dark:text-gray-300">{countdown}s</span>
          </p>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-4">OTP berlaku selama 10 menit</p>
    </div>
  )
}

// ─── Main Register Page ───────────────────────────────────────────────────────
export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [step, setStep] = useState('form') // 'form' | 'otp'
  const [registeredEmail, setRegisteredEmail] = useState('')
  const { register: registerUser, isLoading } = useAuthStore()

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data) => {
    try {
      const result = await registerUser(data)
      setRegisteredEmail(result.email)
      setStep('otp')
      toast.success('OTP dikirim ke email kamu!')
    } catch (err) {
      const errs = err.response?.data?.errors
      if (errs) {
        Object.values(errs).flat().forEach((msg) => toast.error(msg))
      } else {
        toast.error(err.response?.data?.message || 'Registrasi gagal')
      }
    }
  }

  const InputField = ({ label, name, type = 'text', placeholder, rightEl }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <div className="relative">
        <input {...register(name)} type={type} placeholder={placeholder}
          className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10" />
        {rightEl && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightEl}</div>}
      </div>
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name].message}</p>}
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 py-12 px-4">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center mb-8">
          <Logo className="w-12 h-12" />
          <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">KosKita</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {step === 'form' ? 'Buat akun baru' : 'Verifikasi email Anda'}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          {/* Progress indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${step === 'form' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'}`}>
              {step === 'otp' ? <CheckCircle size={14} /> : '1'}
            </div>
            <div className={`flex-1 h-0.5 ${step === 'otp' ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${step === 'otp' ? 'bg-emerald-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
              2
            </div>
          </div>

          {step === 'form' ? (
            <>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors mb-5"
              >
                <ArrowLeft size={15} />
                Kembali ke Beranda
              </Link>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <InputField label="Nama Lengkap" name="name" placeholder="Nama lengkap Anda" />
                <InputField label="Email" name="email" type="email" placeholder="nama@email.com" />
                <InputField label="Nomor Telepon (WhatsApp)" name="phone" type="tel" placeholder="08123456789" />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pekerjaan</label>
                  <select {...register('occupation')}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">-- Pilih Pekerjaan --</option>
                    <option value="mahasiswa">Mahasiswa</option>
                    <option value="karyawan">Karyawan</option>
                    <option value="wiraswasta">Wiraswasta</option>
                    <option value="lainnya">Lainnya</option>
                  </select>
                  {errors.occupation && <p className="text-red-500 text-xs mt-1">{errors.occupation.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Jenis Kelamin</label>
                  <select {...register('gender')}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">-- Pilih Jenis Kelamin --</option>
                    <option value="laki-laki">Laki-laki</option>
                    <option value="perempuan">Perempuan</option>
                  </select>
                  {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender.message}</p>}
                </div>

                <InputField label="Password" name="password" type={showPass ? 'text' : 'password'} placeholder="Min. 8 karakter"
                  rightEl={
                    <button type="button" onClick={() => setShowPass(!showPass)} className="text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  } />

                <InputField label="Konfirmasi Password" name="password_confirmation" type={showConfirm ? 'text' : 'password'} placeholder="Ulangi password"
                  rightEl={
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="text-gray-400 hover:text-gray-600">
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  } />

                <button type="submit" disabled={isLoading}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors mt-2 flex items-center justify-center gap-2">
                  {isLoading && <Loader2 size={16} className="animate-spin" />}
                  {isLoading ? 'Memproses...' : 'Daftar & Kirim OTP'}
                </button>
              </form>

              <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
                Sudah punya akun?{' '}
                <Link to="/login" className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
                  Masuk sekarang
                </Link>
              </p>
            </>
          ) : (
            <OtpStep email={registeredEmail} onEditEmail={() => setStep('form')} />
          )}
        </div>
      </div>
    </div>
  )
}

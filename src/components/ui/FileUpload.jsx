import { useRef, useState } from 'react'
import { Upload, X, Image } from 'lucide-react'

export default function FileUpload({ onChange, accept = 'image/*', maxSizeMB = 2, preview = true, multiple = false, label = 'Upload Foto' }) {
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const [previewUrl, setPreviewUrl] = useState(null)
  const [fileName, setFileName] = useState('')
  const inputRef = useRef(null)

  const validate = (file) => {
    if (!file) return false
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png']
    if (!validTypes.includes(file.type)) {
      setError('Hanya file JPG/JPEG/PNG yang diizinkan')
      return false
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${maxSizeMB}MB`)
      return false
    }
    return true
  }

  const handleFile = (file) => {
    setError('')
    if (!validate(file)) return
    setFileName(file.name)
    onChange(file)
    if (preview) {
      const reader = new FileReader()
      reader.onload = (e) => setPreviewUrl(e.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e) => {
    const file = e.target.files[0]
    if (file) handleFile(file)
  }

  const clear = () => {
    setPreviewUrl(null)
    setFileName('')
    setError('')
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      {previewUrl ? (
        <div className="relative inline-block">
          <img src={previewUrl} alt="Preview" className="w-48 h-36 object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
          <button type="button" onClick={clear}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
            <X size={12} />
          </button>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{fileName}</p>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            dragOver
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-emerald-400 hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
              <Upload size={20} className="text-gray-400" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium text-emerald-600 dark:text-emerald-400">Klik untuk upload</span>{' '}
              atau seret file ke sini
            </p>
            <p className="text-xs text-gray-400">JPG, JPEG, PNG — Maks. {maxSizeMB}MB</p>
          </div>
        </div>
      )}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" multiple={multiple} />
    </div>
  )
}

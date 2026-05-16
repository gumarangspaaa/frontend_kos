import { X } from 'lucide-react'

export default function ImagePreviewModal({ isOpen, src, alt, onClose }) {
  if (!isOpen || !src) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div className="relative max-w-4xl max-h-[90vh] w-full" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose}
          className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors z-10">
          <X size={28} />
        </button>
        <img src={src} alt={alt || 'Preview'} className="w-full h-full object-contain rounded-lg max-h-[85vh]" />
      </div>
    </div>
  )
}

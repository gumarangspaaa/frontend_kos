import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatRupiah(amount) {
  if (!amount && amount !== 0) return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatRupiahShort(amount) {
  if (!amount) return '0'
  if (amount >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(1) + 'M'
  if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(1) + 'jt'
  if (amount >= 1_000) return (amount / 1_000).toFixed(0) + 'rb'
  return amount.toString()
}

export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  })
}

export function getStatusLabel(status) {
  const map = {
    waiting_payment: 'Menunggu Pembayaran',
    payment_uploaded: 'Menunggu Verifikasi',
    payment_rejected: 'Pembayaran Ditolak',
    active: 'Sedang Berlangsung',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
  }
  return map[status] || status
}

export function getStatusColor(status) {
  const map = {
    waiting_payment: 'yellow',
    payment_uploaded: 'blue',
    payment_rejected: 'red',
    active: 'green',
    completed: 'gray',
    cancelled: 'red',
  }
  return map[status] || 'gray'
}

export function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

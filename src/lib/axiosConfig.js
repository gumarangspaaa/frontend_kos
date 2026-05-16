import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request interceptor — attach Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kos_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — 401 → logout + redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Jangan redirect jika sudah di halaman login (biar toast.error bisa muncul)
      const isOnLoginPage = window.location.pathname === '/login'
      if (!isOnLoginPage) {
        localStorage.removeItem('kos_token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

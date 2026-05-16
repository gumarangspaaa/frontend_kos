import { create } from 'zustand'
import api from '../lib/axiosConfig'

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('kos_token') || null,
  isAuthenticated: false,
  isLoading: false,

  // Register — tidak auto-login, harus verifikasi OTP dulu
  register: async (credentials) => {
    set({ isLoading: true })
    try {
      const { data } = await api.post('/auth/register', credentials)
      set({ isLoading: false })
      // Kembalikan email untuk redirect ke step OTP
      return { success: true, email: data.email }
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  // Verifikasi OTP — auto-login setelah berhasil
  verifyOtp: async (email, otp) => {
    set({ isLoading: true })
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp })
      localStorage.setItem('kos_token', data.token)
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false })
      return { success: true, user: data.user }
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  login: async (credentials) => {
    set({ isLoading: true })
    try {
      const { data } = await api.post('/auth/login', credentials)
      const { user, token } = data
      localStorage.setItem('kos_token', token)
      set({ user, token, isAuthenticated: true, isLoading: false })
      return { success: true, user }
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout')
    } catch (_) {}
    localStorage.removeItem('kos_token')
    set({ user: null, token: null, isAuthenticated: false })
  },

  checkAuth: async () => {
    const token = localStorage.getItem('kos_token')
    if (!token) {
      set({ isAuthenticated: false, isLoading: false })
      return
    }
    set({ isLoading: true })
    try {
      const { data } = await api.get('/auth/me')
      set({ user: data.user, token, isAuthenticated: true, isLoading: false })
    } catch (_) {
      localStorage.removeItem('kos_token')
      set({ user: null, token: null, isAuthenticated: false, isLoading: false })
    }
  },

  setUser: (user) => set({ user }),
}))

export default useAuthStore

import { create } from 'zustand'

const savedTheme = localStorage.getItem('kos_theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const initialDark = savedTheme ? savedTheme === 'dark' : prefersDark

const useThemeStore = create((set) => ({
  isDark: initialDark,

  toggleTheme: () =>
    set((state) => {
      const newDark = !state.isDark
      if (newDark) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
      localStorage.setItem('kos_theme', newDark ? 'dark' : 'light')
      return { isDark: newDark }
    }),

  initTheme: () => {
    if (initialDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    set({ isDark: initialDark })
  },
}))

export default useThemeStore

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/superadmin/',
  plugins: [react()],
  server: {
    proxy: {
      '/nanoApp': {
        target: 'https://13.232.59.23',
        changeOrigin: true,
      },
    },
  },
})
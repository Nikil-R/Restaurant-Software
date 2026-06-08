import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/superadmin/',
  plugins: [react()],
  server: {
    proxy: {
      '/nanoApp': {
        target: 'http://13.232.70.137:8083',
        changeOrigin: true,
      },
    },
  },
})
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/superadmin/',
  plugins: [react()],
  server: {
    proxy: {
      '/nanoApp': {
        target: 'http://15.206.117.213:8083',
        changeOrigin: true,
      },
    },
  },
})
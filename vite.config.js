import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/revistas': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true,
        bypass(req) {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      '/areas': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true,
      },
      '/tipos': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true,
      },
      '/frecuencias': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true,
      },
      '/paises': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true,
      },
    },
  },
})
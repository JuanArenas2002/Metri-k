import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/gruplac': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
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
      '/scienti': {
        target: 'https://metrik.unisimon.edu.co',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

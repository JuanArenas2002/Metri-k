/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Vendors pesados en chunks propios: cachean aparte y no inflan el entry.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          echarts: ['echarts'],
          recharts: ['recharts'],
          pdf: ['jspdf', 'html2canvas'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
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
      '/areas':       { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/tipos':       { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/frecuencias': { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/paises':      { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/cuartiles':   { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/editoriales': { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/qs-broad':    { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/qs-subject':  { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/asjc':        { target: 'http://127.0.0.1:8002', changeOrigin: true },
      '/scienti': {
        target: 'https://metrik.unisimon.edu.co',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

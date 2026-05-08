// vite.config.js — Build tool configuration
//
// Vite is the build tool for the React app.
// It handles:
//   - "npm run dev"   → starts a fast dev server with hot reload
//   - "npm run build" → bundles your React app into static files
//     that AWS Amplify will host.
//
// The proxy setting below is for development ONLY.
// In dev, requests to /api/... are forwarded to localhost:8080
// so you don't get CORS errors while testing locally.

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy: when running "npm run dev", API calls go to Spring Boot
    // Without this, the browser would block cross-origin requests in dev
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})

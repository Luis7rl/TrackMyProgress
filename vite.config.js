import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// Version visible en Ajustes: commit (lo inyecta Vercel al construir) + fecha.
const commit = (process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7)
const buildDate = new Date().toISOString().slice(0, 16).replace('T', ' ')

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(`${commit} · ${buildDate} UTC`),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png'],
      workbox: {
        // Las funciones de /api (Hevy, pasos del Atajo) las sirve Vercel: que la app
        // instalada no las intercepte devolviendo la página principal.
        navigateFallbackDenylist: [/^\/api\//],
      },
      manifest: {
        name: 'TrackMyProgress',
        short_name: 'TrackMyProgress',
        description: 'Seguimiento personal de gimnasio, dieta, estudios y peso corporal',
        theme_color: '#7c3aed',
        background_color: '#020617',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
})

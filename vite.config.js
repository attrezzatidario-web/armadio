import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  build: { outDir: 'docs' }, // docs: cartella letta da GitHub Pages
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icona-180.png'],
      manifest: {
        name: 'Armadio', short_name: 'Armadio', description: 'Il mio armadio', lang: 'it',
        start_url: './', scope: './', display: 'standalone', background_color: '#000000', theme_color: '#000000',
        icons: [
          { src: 'icona-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icona-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icona-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})

import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { version } from './package.json';

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  build: {
    chunkSizeWarningLimit: 1500,
    rolldownOptions: {
      output: {
        // Phaser va en su propio chunk: casi nunca cambia, así el service worker
        // no lo vuelve a descargar en cada despliegue del juego.
        codeSplitting: {
          groups: [{ name: 'phaser', test: /node_modules[\\/]phaser[\\/]/ }],
        },
      },
    },
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Juego Rafa',
        short_name: 'JuegoRafa',
        description: 'Plataformas educativo para niños de 4 a 6 años',
        lang: 'es',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#8FD3FF',
        theme_color: '#8FD3FF',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,json,mp3,ogg,woff2}'] },
    }),
  ],
});

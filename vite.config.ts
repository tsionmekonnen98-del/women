import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/chef-hat.svg', 'partners/enat-bank-logo.webp'],
      manifest: {
        name: "Mama's Kitchen",
        short_name: "Mama's Kitchen",
        description: 'Ethiopian home recipes, favorites and shopping list.',
        start_url: '/',
        display: 'standalone',
        background_color: '#FAF6EE',
        theme_color: '#FAF6EE',
        icons: [
          {
            src: '/icons/chef-hat.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,woff,mp3,webp,json}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /^\/api\//,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
});

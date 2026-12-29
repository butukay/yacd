import * as path from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

import pkg from './package.json' with { type: 'json' };
import { isResolvedSkin } from './src/modules/skin';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  define: {
    __VERSION__: JSON.stringify(pkg.version),
    __DEFAULT_SKIN__: JSON.stringify(isResolvedSkin(mode) ? mode : 'auto'),
  },
  base: './',
  server: {
    host: '127.0.0.1',
    port: 3000,
  },
  resolve: {
    alias: {
      '~': path.resolve(import.meta.dirname, './src'),
    },
  },
  publicDir: 'assets',
  build: {
    // sourcemap: true,
    // the default value is 'dist'
    // which make more sense
    // but change this may break other people's tools
    outDir: 'public',
  },
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      srcDir: 'src',
      filename: 'sw.ts',
      strategies: 'injectManifest',
      injectRegister: false,
      base: './',
      includeAssets: ['yacd.svg', 'yacd.ico', 'yacd.png', 'apple-touch-icon-precomposed.png'],
      manifest: {
        id: './',
        name: 'yacd - Yet Another Clash Dashboard',
        short_name: 'yacd',
        description: 'Yet Another Clash Dashboard',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#eef2f6',
        theme_color: '#eef2f6',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'yacd.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
}));

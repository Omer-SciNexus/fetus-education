/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Emits /sw.js from src/pwa/sw.js at build time, filled in with this build's file list so
 * the installed app can open offline. Build only: the dev server never registers it.
 */
function serviceWorker(): Plugin {
  return {
    name: 'little-bloom-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const template = readFileSync(fileURLToPath(new URL('./src/pwa/sw.js', import.meta.url)), 'utf8')
      const built = Object.keys(bundle)
        .filter((file) => /\.(js|css)$/.test(file))
        .map((file) => `/${file}`)
      const precache = ['/', '/favicon.svg', '/manifest.webmanifest', ...built.sort()]
      const version = createHash('sha256').update(template).update(precache.join('\n')).digest('hex').slice(0, 12)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precache)),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Bind IPv4 explicitly: "localhost" may resolve to ::1 only on some Windows setups.
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        // Keep vendor libraries in separate cacheable chunks.
        manualChunks(id) {
          const path = id.replace(/\\/g, '/')
          if (!path.includes('/node_modules/')) return
          if (/\/node_modules\/(react|react-dom|react-router|scheduler)\//.test(path)) return 'react'
          if (path.includes('/node_modules/@supabase/')) return 'supabase'
          if (path.includes('/node_modules/@tanstack/')) return 'query'
        },
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
})

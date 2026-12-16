import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const src = (p: string) => fileURLToPath(new URL(`./src/${p}`, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: 'next/link', replacement: src('shims/link.tsx') },
      { find: 'next/navigation', replacement: src('shims/navigation.ts') },
      { find: /^@\//, replacement: src('') },
    ],
  },
  server: { proxy: { '/api': 'http://localhost:3300', '/uploads': 'http://localhost:3300' } },
})

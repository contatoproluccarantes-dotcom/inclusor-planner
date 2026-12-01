import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import aiProxy from './server/aiProxy.js'

const root = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  logLevel: 'error',
  plugins: [react(), aiProxy()],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
    },
  },
});

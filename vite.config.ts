import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { staticHead } from './scripts/static-head.ts'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), staticHead(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL)],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Sem isto, o Vite sobe as pastas e usa o postcss.config.js de outro projeto.
  css: { postcss: {} },
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
}))

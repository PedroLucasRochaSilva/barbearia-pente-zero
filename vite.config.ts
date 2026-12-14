import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { connectPolicy } from './scripts/connect-policy.ts'
import { serviceWorker } from './scripts/service-worker.ts'
import { staticHead } from './scripts/static-head.ts'
import { barberAiServer } from './server/vite.ts'

export default defineConfig(({ mode }) => {
  const site = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [
      react(),
      tailwindcss(),
      connectPolicy(site.VITE_SUPABASE_URL),
      staticHead(site.VITE_SITE_URL),
      serviceWorker(),
      barberAiServer(loadEnv(mode, process.cwd(), 'BARBER_AI_')),
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    // Sem isto, o Vite sobe as pastas e usa o postcss.config.js de outro projeto.
    css: { postcss: {} },
    server: { port: 5180, strictPort: true },
    preview: { port: 5181, strictPort: true },
  }
})

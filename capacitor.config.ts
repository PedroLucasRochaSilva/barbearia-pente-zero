import type { CapacitorConfig } from '@capacitor/cli'

/**
 * APK de Android: o mesmo `dist/` do site, empacotado. Não existe /api/barber-ai aqui (a IA paga fica desligada),
 * e o service worker não é registrado (src/lib/serviceWorker.ts).
 */
const config: CapacitorConfig = {
  appId: 'app.pentezero.barbearia',
  appName: 'Pente Zero',
  webDir: 'dist',
  backgroundColor: '#000000',
  server: { androidScheme: 'https' },
  plugins: {
    // Páginas ocupam a tela toda e usam env(safe-area-inset-*), como no PWA. Ícones claros da barra de status sobre o preto.
    SystemBars: { insetsHandling: 'css', style: 'DARK' },
  },
}

export default config

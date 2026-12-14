import { Outlet } from 'react-router'
import { AppPrompts } from '@/components/app/AppPrompts'
import { BottomNav } from '@/components/app/BottomNav'
import { OfflineBanner } from '@/components/app/OfflineBanner'
import { useInstalledApp } from '@/lib/appMode'
import { Footer } from './Footer'
import { Header } from './Header'

export function SiteLayout() {
  const installed = useInstalledApp()
  return (
    // No app instalado, a barra de abas fica sobre o rodapé da página: este espaço evita cobri-lo.
    <div className={installed ? 'pb-[calc(3.5rem+env(safe-area-inset-bottom))]' : undefined}>
      <Header />
      <OfflineBanner />
      <main id="conteudo" tabIndex={-1} className="min-h-[70svh] outline-none">
        <Outlet />
      </main>
      <Footer />
      {installed && <BottomNav />}
      <AppPrompts />
    </div>
  )
}

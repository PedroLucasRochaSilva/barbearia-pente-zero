import { Outlet } from 'react-router'
import { Footer } from './Footer'
import { Header } from './Header'

export function SiteLayout() {
  return (
    <>
      <Header />
      <main id="conteudo" tabIndex={-1} className="min-h-[70svh] outline-none">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

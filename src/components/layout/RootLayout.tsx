import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { ToastProvider } from '@/components/ui/Toast'
import { ShopDataProvider } from '@/hooks/ShopDataProvider'
import { cx } from '@/lib/cx'

/** Casca comum ao site e ao painel: dados, avisos, rolagem e foco ao trocar de página. */
export function RootLayout() {
  const { pathname } = useLocation()
  const navigating = useNavigation().state !== 'idle'
  const previous = useRef(pathname)

  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    document.getElementById('conteudo')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <ShopDataProvider>
      <ToastProvider>
        <a
          href="#conteudo"
          className="fixed top-3 left-3 z-50 -translate-y-20 rounded-fio bg-ouro px-5 py-3 font-semibold text-preto focus:translate-y-0"
        >
          Ir para o conteúdo
        </a>
        <div
          aria-hidden="true"
          className={cx(
            'fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-ouro transition-transform ease-corte',
            navigating ? 'scale-x-75 duration-[2000ms]' : 'scale-x-0 duration-0',
          )}
        />
        <Outlet />
        <ScrollRestoration />
      </ToastProvider>
    </ShopDataProvider>
  )
}

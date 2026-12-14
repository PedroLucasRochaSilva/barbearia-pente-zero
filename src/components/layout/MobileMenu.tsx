import { X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { NavLink } from 'react-router'
import { HoursList } from '@/components/shop/HoursList'
import { ButtonLink } from '@/components/ui/Button'
import { cx } from '@/lib/cx'
import { Logo } from './Logo'
import { navigation } from './nav'

/** Menu de tela cheia para celular e tablet, sobre um <dialog> nativo. */
export function MobileMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  // Layout effect pelo mesmo motivo do Dialog: close() precisa rodar antes de o elemento sair da página.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    // Se a janela crescer até o menu de desktop, este não faz mais sentido.
    const desktop = window.matchMedia('(min-width: 64rem)')
    desktop.addEventListener('change', onClose)
    return () => {
      desktop.removeEventListener('change', onClose)
      dialog?.close()
    }
  }, [onClose])

  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-preto opacity-100 transition-opacity duration-200 starting:opacity-0"
    >
      <div className="flex min-h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <div className="faixa flex h-18 shrink-0 items-center justify-between">
          <Logo />
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={onClose}
            className="-mr-2 grid size-11 place-items-center rounded-fio transition-colors hover:bg-branco/10"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
        </div>
        <nav aria-label="Principal" className="faixa flex-1 py-8">
          <ul>
            {[{ to: '/', label: 'Início' }, ...navigation].map((item) => (
              <li key={item.to} className="border-b border-linha">
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => cx('titulo-2 block py-5', isActive && 'text-ouro')}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <ButtonLink to="/agendar" size="lg" className="mt-8 w-full" onClick={onClose}>
            Agendar horário
          </ButtonLink>
        </nav>
        <div className="faixa pb-10 text-cinza">
          <HoursList />
        </div>
      </div>
    </dialog>
  )
}

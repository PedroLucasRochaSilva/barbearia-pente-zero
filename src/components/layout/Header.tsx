import { Menu } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { BackButton } from '@/components/app/BackButton'
import { ButtonLink } from '@/components/ui/Button'
import { business } from '@/config/business'
import { useInstalledApp } from '@/lib/appMode'
import { cx } from '@/lib/cx'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { navigation } from './nav'

export function Header() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const installed = useInstalledApp()

  return (
    <header className="sticky top-0 z-30 border-b border-linha/70 bg-preto pt-[env(safe-area-inset-top)]">
      <div className="faixa flex h-18 items-center justify-between gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-1">
          {installed && <BackButton />}
          <Link to="/" aria-label={`${business.name}, página inicial`} className="py-2">
            <Logo />
          </Link>
        </div>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx(
                  'relative px-4 py-3 font-medium transition-colors hover:text-branco',
                  'after:absolute after:inset-x-4 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-ouro after:transition-transform after:duration-200 after:ease-corte',
                  isActive ? 'text-branco after:scale-x-100' : 'text-cinza after:scale-x-0 hover:after:scale-x-100',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* No app instalado, "Agendar" já é uma aba. */}
          {!installed && (
            <ButtonLink to="/agendar" size="sm" className="max-sm:px-3">
              <span>
                Agendar<span className="max-sm:sr-only"> horário</span>
              </span>
            </ButtonLink>
          )}
          <button
            type="button"
            aria-label="Abrir menu"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="-mr-2 grid size-11 place-items-center rounded-fio transition-colors hover:bg-branco/10 lg:hidden"
          >
            <Menu aria-hidden="true" className="size-6" />
          </button>
        </div>
      </div>
      {open && <MobileMenu onClose={close} />}
    </header>
  )
}

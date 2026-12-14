import { CalendarDays, House, ScanFace, Scissors, Tag } from 'lucide-react'
import { NavLink } from 'react-router'
import { appTabs } from '@/components/layout/nav'
import { cx } from '@/lib/cx'

const icons = { '/': House, '/cortes': Scissors, '/barber-ai': ScanFace, '/servicos': Tag, '/agendar': CalendarDays }

/** Barra de abas do app instalado. Fica fora do site aberto no navegador, que já tem o menu do topo. */
export function BottomNav() {
  return (
    <nav
      aria-label="Abas do app"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-preto pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-xl">
        {appTabs.map(({ to, label }) => {
          const Icon = icons[to]
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cx(
                    'flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium transition-colors active:scale-[0.97]',
                    isActive ? 'text-ouro' : 'text-cinza',
                  )
                }
              >
                <Icon aria-hidden="true" className="size-6" />
                {label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

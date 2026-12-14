import { CalendarDays, Clock, LogOut, Scissors, UserRound, UsersRound } from 'lucide-react'
import { useCallback } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { SignIn } from '@/components/admin/SignIn'
import { Logo } from '@/components/layout/Logo'
import { LoadError, Loading, Skeleton } from '@/components/ui/Feedback'
import { adminSeo } from '@/config/seo'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { cx } from '@/lib/cx'
import { getRepository } from '@/services'

const links = [
  { to: '/admin', label: 'Agenda', icon: CalendarDays },
  { to: '/admin/servicos', label: 'Serviços', icon: Scissors },
  { to: '/admin/barbeiros', label: 'Barbeiros', icon: UserRound },
  { to: '/admin/horarios', label: 'Horários', icon: Clock },
  { to: '/admin/clientes', label: 'Clientes', icon: UsersRound },
]

export function Component() {
  useSeo(adminSeo('Barbearia'), { noIndex: true })
  const load = useCallback(async () => ({ session: await (await getRepository()).getSession() }), [])
  const { data, failed, reload } = useAsync(load)

  if (failed) {
    return (
      <main id="conteudo" tabIndex={-1} className="faixa py-24">
        <LoadError what="o painel" onRetry={reload} />
      </main>
    )
  }
  if (!data) {
    return (
      <Loading label="Abrindo o painel…">
        <div className="faixa py-24">
          <Skeleton className="h-64" />
        </div>
      </Loading>
    )
  }
  if (!data.session) return <SignIn onSignedIn={reload} />

  async function signOut() {
    await (await getRepository()).signOut()
    reload()
  }

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
      <header className="border-linha bg-carvao max-lg:pt-[env(safe-area-inset-top)] lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:border-r lg:p-5">
        <div className="flex h-16 items-center justify-between px-5 lg:px-0">
          <Link to="/" aria-label="Ver o site" className="py-2">
            <Logo />
          </Link>
          <button type="button" onClick={signOut} aria-label="Sair do painel" className="-mr-2 grid size-11 place-items-center rounded-fio text-cinza transition-colors hover:bg-branco/10 hover:text-branco lg:hidden">
            <LogOut aria-hidden="true" className="size-5" />
          </button>
        </div>
        <nav aria-label="Painel" className="lg:mt-6 lg:flex-1">
          <ul className="grid grid-cols-5 border-y border-linha lg:block lg:space-y-1 lg:border-0">
            {links.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    cx(
                      'flex min-h-14 flex-col items-center justify-center gap-1 border-b-2 text-sm transition-colors lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-fio lg:border-0 lg:px-3 lg:text-base',
                      isActive ? 'border-ouro bg-branco/8 text-branco' : 'border-transparent text-cinza hover:text-branco',
                    )
                  }
                >
                  <Icon aria-hidden="true" className="size-5" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden border-t border-linha pt-4 text-[0.9375rem] text-cinza lg:block">
          <p className="truncate">{data.session.label}</p>
          <button type="button" onClick={signOut} className="mt-1 flex min-h-11 items-center gap-2 transition-colors hover:text-branco">
            <LogOut aria-hidden="true" className="size-4" />
            Sair
          </button>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="min-w-0 px-5 py-8 outline-none md:px-10 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}

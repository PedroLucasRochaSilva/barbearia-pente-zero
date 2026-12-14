import { Link, useSearchParams } from 'react-router'
import { CompareInvite } from '@/components/cuts/CompareInvite'
import { CutCard } from '@/components/cuts/CutCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { ChoiceGroup } from '@/components/ui/Field'
import { pageSeo } from '@/config/seo'
import { cuts } from '@/data/cuts'
import { useSeo } from '@/hooks/useSeo'

const filters = [
  { value: 'todos', label: 'Todos' },
  { value: 'clássico', label: 'Clássico' },
  { value: 'atual', label: 'Atual' },
  { value: 'marcante', label: 'Marcante' },
] as const

export function Component() {
  useSeo(pageSeo['/cortes']!)
  const [search, setSearch] = useSearchParams()
  const filter = filters.find((f) => f.value === search.get('estilo'))?.value ?? 'todos'
  const visible = cuts.filter((c) => filter === 'todos' || c.look === filter)

  return (
    <>
      <PageHeader title="Catálogo de cortes">
        <p>
          O pente embaixo de cada foto mostra o comprimento do cabelo, da nuca ao topo. Abra um corte para ver como pedir
          ao barbeiro. Procura trança?{' '}
          <Link to="/trancas" className="text-branco underline decoration-borda underline-offset-4 hover:decoration-ouro">
            Veja os tipos de trança
          </Link>
          .
        </p>
      </PageHeader>
      <div className="faixa pb-24 md:pb-36">
        <ChoiceGroup
          legend="Estilo"
          name="estilo"
          value={filter}
          options={filters}
          onChange={(value) =>
            setSearch(value === 'todos' ? {} : { estilo: value }, { replace: true, preventScrollReset: true })
          }
        />
        <p role="status" className="mt-4 text-cinza">
          {visible.length} cortes
        </p>
        <div className="mt-10 grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((cut) => (
            <CutCard key={cut.slug} cut={cut} sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 48vw, 100vw" />
          ))}
          <CompareInvite cutCount={visible.length} />
        </div>
      </div>
    </>
  )
}

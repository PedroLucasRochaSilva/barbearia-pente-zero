import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import { ComparePanel } from '@/components/cuts/ComparePanel'
import { CompareTable } from '@/components/cuts/CompareTable'
import { Suggestions } from '@/components/cuts/Suggestions'
import { PageHeader } from '@/components/layout/PageHeader'
import { pageSeo } from '@/config/seo'
import { cuts, findCut } from '@/data/cuts'
import { useSeo } from '@/hooks/useSeo'

export function Component() {
  useSeo(pageSeo['/simulador']!)
  const [search, setSearch] = useSearchParams()
  const comparison = useRef<HTMLDivElement>(null)

  const a = findCut(search.get('a')) ?? cuts[0]!
  const requested = findCut(search.get('b')) ?? findCut('high-fade')!
  const b = requested.slug === a.slug ? cuts.find((c) => c.slug !== a.slug)! : requested

  const compare = (next: { a?: string; b?: string }) =>
    setSearch({ a: a.slug, b: b.slug, ...next }, { replace: true, preventScrollReset: true })

  return (
    <>
      <PageHeader title="Compare antes de cortar">
        <p>
          Escolha dois estilos e veja as fotos de referência lado a lado. Os pentes mostram onde cada corte é mais curto.
        </p>
      </PageHeader>
      <div ref={comparison} className="faixa scroll-mt-24 pb-24 md:pb-32">
        <div className="grid grid-cols-2 gap-4 md:gap-8">
          <ComparePanel key={`a-${a.slug}`} label="Primeiro corte" cut={a} other={b} onChange={(slug) => compare({ a: slug })} />
          <ComparePanel key={`b-${b.slug}`} label="Segundo corte" cut={b} other={a} onChange={(slug) => compare({ b: slug })} />
        </div>
        <div className="mt-14">
          <CompareTable a={a} b={b} />
        </div>
      </div>
      <Suggestions
        onCompare={(slug) => {
          if (slug !== a.slug) compare({ b: slug })
          const still = matchMedia('(prefers-reduced-motion: reduce)').matches
          comparison.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
        }}
      />
    </>
  )
}

import { CutCard } from '@/components/cuts/CutCard'
import { ButtonLink } from '@/components/ui/Button'
import { cuts } from '@/data/cuts'

const popular = cuts.filter((c) => c.popular)

export function PopularCuts() {
  return (
    <section aria-labelledby="populares" className="secao border-t border-linha">
      <div className="faixa">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 id="populares" className="titulo-2">
            Cortes mais populares
          </h2>
          <ButtonLink to="/cortes" variant="outline">
            Ver os {cuts.length} cortes
          </ButtonLink>
        </div>
        <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((cut) => (
            <CutCard key={cut.slug} cut={cut} heading="h3" sizes="(min-width: 64rem) 24vw, (min-width: 40rem) 48vw, 100vw" />
          ))}
        </div>
      </div>
    </section>
  )
}

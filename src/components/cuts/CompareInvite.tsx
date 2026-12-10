import { ButtonLink } from '@/components/ui/Button'
import { Comb } from '@/components/ui/Comb'
import { findCut } from '@/data/cuts'
import { cx } from '@/lib/cx'

/** Ocupa as colunas que sobram na última linha do catálogo, que muda com o filtro. */
const spanByRemainder = ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-1'] as const

const pair = ['mullet', 'high-fade'].map((slug) => findCut(slug)!)

export function CompareInvite({ cutCount }: { cutCount: number }) {
  return (
    <aside
      aria-labelledby="comparar"
      className={cx(
        'flex flex-col justify-between gap-12 bg-carvao p-6 md:p-10',
        cutCount % 2 === 0 && 'sm:col-span-2',
        spanByRemainder[cutCount % 3],
      )}
    >
      <div aria-hidden="true" className="grid grid-cols-2 gap-6 md:gap-10">
        {pair.map((cut) => (
          <Comb key={cut.slug} profile={cut.profile} label={cut.name} teeth={24} className="h-32" />
        ))}
      </div>
      <div>
        <h2 id="comparar" className="titulo-2 max-w-[14ch]">
          Na dúvida entre dois cortes?
        </h2>
        <p className="mt-5 mb-8 max-w-[40ch] text-cinza">
          O simulador põe as fotos, os pentes e o tempo de retoque lado a lado.
        </p>
        <ButtonLink to="/simulador" variant="outline">
          Comparar cortes
        </ButtonLink>
      </div>
    </aside>
  )
}

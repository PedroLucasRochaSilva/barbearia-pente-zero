import { Link } from 'react-router'
import { bookingUrl } from '@/components/booking/params'
import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'
import { findCut, upkeepOf } from '@/data/cuts'
import type { Recommendation } from '@/domain/barberAi/types'
import { Meter } from './Meter'

export function RankingItem({ item, first }: { item: Recommendation; first: boolean }) {
  const cut = findCut(item.slug)
  if (!cut) return null
  const facts = [
    ['Comprimento', item.length],
    ['Degradê', item.fade],
    ['Características', `Estilo ${cut.look}, topo ${cut.top}, manutenção ${upkeepOf(cut)}`],
    ['Diga ao barbeiro', item.barberNote],
  ] as const
  return (
    <li className="grid gap-x-10 gap-y-6 border-b border-linha py-10 sm:grid-cols-[12rem_1fr] lg:grid-cols-[16rem_1fr]">
      <figure className="max-sm:max-w-60">
        <Photo name={cut.photos[0]!.name} alt={cut.photos[0]!.alt} sizes="(min-width: 64rem) 256px, 240px" className="aspect-4/5 w-full" />
        <figcaption className="mt-2 text-sm text-cinza">Foto de referência</figcaption>
      </figure>
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="titulo-3">
            <Link to={`/cortes/${cut.slug}`} className="underline decoration-borda underline-offset-4 transition-colors hover:decoration-ouro">
              {cut.name}
            </Link>
          </h3>
          <p className="shrink-0 text-2xl font-semibold tabular-nums">
            {item.score}
            <span className="text-base font-normal text-cinza">
              <span aria-hidden="true">/100</span>
              <span className="sr-only"> de 100 de compatibilidade estimada</span>
            </span>
          </p>
        </div>
        <div className="mt-3">
          <Meter value={item.score} />
        </div>
        <p className="mt-5 max-w-[62ch] text-lg">{item.reason}</p>
        <dl className="mt-5 grid gap-x-8 gap-y-4 text-[0.9375rem] md:grid-cols-2">
          {facts.map(([term, text]) => (
            <div key={term}>
              <dt className="text-cinza">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink
          to={bookingUrl({ service: 'corte-masculino', cut: cut.slug, step: 'barbeiro' })}
          variant={first ? 'solid' : 'outline'}
          className="mt-6 uppercase"
        >
          <span>
            Agendar esse corte<span className="sr-only">: {cut.name}</span>
          </span>
        </ButtonLink>
      </div>
    </li>
  )
}

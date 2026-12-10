import { upkeepOf, type Cut } from '@/data/cuts'

export function CutFacts({ cut }: { cut: Cut }) {
  const facts = [
    { term: 'Indicado para', text: cut.suits },
    { term: 'Como pedir', text: cut.ask },
    { term: 'Finalização', text: cut.styling },
    { term: 'Pentes da máquina', text: cut.guards },
    { term: 'Retoque', text: `A cada ${cut.upkeepDays} dias, em média (manutenção ${upkeepOf(cut)})` },
  ]
  return (
    <dl className="border-t border-linha">
      {facts.map((f) => (
        <div key={f.term} className="grid gap-x-6 gap-y-1 border-b border-linha py-4 sm:grid-cols-[10rem_1fr]">
          <dt className="text-cinza">{f.term}</dt>
          <dd>{f.text}</dd>
        </div>
      ))}
    </dl>
  )
}

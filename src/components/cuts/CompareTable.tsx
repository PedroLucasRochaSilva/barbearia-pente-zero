import { bookingUrl } from '@/components/booking/params'
import { ButtonLink } from '@/components/ui/Button'
import { upkeepOf, type Cut } from '@/data/cuts'

const rows: { label: string; value: (cut: Cut) => string }[] = [
  { label: 'Estilo', value: (c) => c.look },
  { label: 'Topo', value: (c) => c.top },
  { label: 'Pentes', value: (c) => c.guards },
  { label: 'Retoque', value: (c) => `${c.upkeepDays} dias (manutenção ${upkeepOf(c)})` },
  { label: 'Finalização', value: (c) => c.styling },
  { label: 'Indicado para', value: (c) => c.suits },
]

export function CompareTable({ a, b }: { a: Cut; b: Cut }) {
  return (
    <table className="w-full table-fixed border-collapse text-left align-top [&_:is(td,th):nth-child(2)]:pl-2 md:[&_:is(td,th):nth-child(2)]:pl-4">
      <caption className="sr-only">
        Comparação entre {a.name} e {b.name}
      </caption>
      <thead>
        <tr className="border-b border-borda">
          {[a, b].map((c) => (
            <th key={c.slug} scope="col" className="titulo-3 pr-4 pb-4 align-bottom">
              {c.name}
            </th>
          ))}
        </tr>
      </thead>
      {rows.map((row) => (
        <tbody key={row.label} className="border-b border-linha">
          <tr>
            <th colSpan={2} scope="rowgroup" className="pt-4 font-normal text-cinza">
              {row.label}
            </th>
          </tr>
          <tr>
            {[a, b].map((c) => (
              <td key={c.slug} className="pt-1 pr-4 pb-4 align-top first-letter:uppercase">
                {row.value(c)}
              </td>
            ))}
          </tr>
        </tbody>
      ))}
      <tfoot>
        <tr>
          {[a, b].map((c) => (
            <td key={c.slug} className="pt-6 align-top first:pr-2">
              <ButtonLink to={bookingUrl({ service: 'corte-masculino', cut: c.slug, step: 'barbeiro' })} className="w-full sm:w-auto">
                <span>
                  Agendar<span className="sr-only"> {c.name}</span>
                </span>
              </ButtonLink>
            </td>
          ))}
        </tr>
      </tfoot>
    </table>
  )
}

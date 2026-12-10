import { formatMoney } from '@/domain/money'
import type { Appointment, DateKey } from '@/domain/types'

export function DaySummary({ appointments, today }: { appointments: Appointment[]; today: DateKey }) {
  const active = appointments.filter((a) => a.status !== 'cancelled')
  const todays = active.filter((a) => a.date === today)
  const facts = [
    { term: 'Atendimentos hoje', value: todays.length },
    { term: 'Previsto para hoje', value: formatMoney(todays.reduce((sum, a) => sum + a.priceCents, 0)) },
    { term: 'Esperando confirmação', value: active.filter((a) => a.status === 'pending' && a.date >= today).length },
  ]
  return (
    <dl className="mb-10 grid gap-px overflow-hidden rounded-fio bg-linha sm:grid-cols-3">
      {facts.map((f) => (
        <div key={f.term} className="flex items-baseline justify-between gap-4 bg-carvao p-5 sm:block">
          <dt className="text-cinza">{f.term}</dt>
          <dd className="text-3xl font-semibold tabular-nums [font-stretch:112%] sm:mt-1">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

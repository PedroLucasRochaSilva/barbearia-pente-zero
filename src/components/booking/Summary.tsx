import { formatMoney } from '@/domain/money'
import { formatDateLong, formatDuration, formatTime } from '@/domain/time'
import type { Booking } from './useBooking'

export function Summary({ booking }: { booking: Booking }) {
  const { service, barber, anyBarber, assigned, date, slot, cut } = booking
  const barberText = barber?.name ?? (anyBarber ? (assigned ? `${assigned.name} (sem preferência)` : 'Sem preferência') : null)
  const rows = [
    { term: 'Serviço', text: service?.name },
    { term: 'Corte', text: cut?.name },
    { term: 'Barbeiro', text: barberText },
    { term: 'Dia', text: slot && date ? formatDateLong(date) : null },
    { term: 'Horário', text: slot && service ? `${formatTime(slot.start)} às ${formatTime(slot.start + service.durationMin)}` : null },
    { term: 'Duração', text: service && !slot ? formatDuration(service.durationMin) : null },
  ].filter((r) => r.text)

  return (
    <section aria-labelledby="resumo" className="rounded-fio bg-grafite p-6">
      <h2 id="resumo" className="titulo-3">
        Seu agendamento
      </h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-cinza">Escolha um serviço para começar.</p>
      ) : (
        <dl className="mt-4 space-y-3">
          {rows.map((r) => (
            <div key={r.term} className="grid grid-cols-[5.5rem_1fr] gap-3">
              <dt className="text-cinza">{r.term}</dt>
              <dd className="min-w-0 break-words first-letter:uppercase">{r.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {service && (
        <p className="mt-5 flex items-baseline justify-between border-t border-linha pt-5">
          <span className="text-cinza">Total, pago na barbearia</span>
          <span className="text-2xl font-semibold text-ouro tabular-nums">{formatMoney(service.priceCents)}</span>
        </p>
      )}
    </section>
  )
}

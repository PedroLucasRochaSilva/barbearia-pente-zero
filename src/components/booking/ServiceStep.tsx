import { Empty } from '@/components/ui/Feedback'
import { formatMoney } from '@/domain/money'
import { formatDuration } from '@/domain/time'
import { OptionLink } from './OptionLink'
import type { Booking } from './useBooking'

export function ServiceStep({ booking }: { booking: Booking }) {
  if (booking.services.length === 0) return <Empty title="Nenhum serviço aberto para agendamento">Volte mais tarde.</Empty>
  return (
    <ul className="space-y-3">
      {booking.services.map((s) => (
        <li key={s.id}>
          <OptionLink
            to={booking.linkTo({ service: s.id, time: null, step: 'barbeiro' })}
            selected={s.id === booking.service?.id}
            title={s.name}
            description={s.description}
            aside={
              <>
                <span className="block text-xl font-semibold text-ouro tabular-nums">{formatMoney(s.priceCents)}</span>
                <span className="block text-[0.9375rem] text-cinza">{formatDuration(s.durationMin)}</span>
              </>
            }
          />
        </li>
      ))}
    </ul>
  )
}

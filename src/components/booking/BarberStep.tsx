import { Empty } from '@/components/ui/Feedback'
import { OptionLink } from './OptionLink'
import { ANY_BARBER } from './params'
import type { Booking } from './useBooking'

export function BarberStep({ booking }: { booking: Booking }) {
  if (booking.barbers.length === 0) return <Empty title="Nenhum barbeiro com agenda aberta">Volte mais tarde.</Empty>
  return (
    <ul className="space-y-3">
      <li>
        <OptionLink
          to={booking.linkTo({ barber: ANY_BARBER, time: null, step: 'horario' })}
          selected={booking.anyBarber}
          title="Sem preferência"
          description="Mostra os horários de toda a equipe"
        />
      </li>
      {booking.barbers.map((b) => (
        <li key={b.id}>
          <OptionLink
            to={booking.linkTo({ barber: b.id, time: null, step: 'horario' })}
            selected={b.id === booking.barber?.id}
            title={b.name}
            description={b.specialty}
          />
        </li>
      ))}
    </ul>
  )
}

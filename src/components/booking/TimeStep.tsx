import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Feedback'
import { formatDateLong, formatTime } from '@/domain/time'
import { cx } from '@/lib/cx'
import { DayGrid } from './DayGrid'
import { ANY_BARBER } from './params'
import type { Booking } from './useBooking'

const periods = [
  { label: 'Manhã', from: 0, to: 720 },
  { label: 'Tarde', from: 720, to: 1080 },
  { label: 'Noite', from: 1080, to: 1440 },
]

export function TimeStep({ booking }: { booking: Booking }) {
  const { date, slots, slot } = booking
  if (!date) {
    return (
      <Empty title="Sem horários livres nos próximos 30 dias">
        <p>Tente com outro barbeiro ou outro serviço.</p>
        <ButtonLink to={booking.linkTo({ barber: ANY_BARBER, time: null, step: 'horario' })} variant="outline" className="mt-5">
          Ver toda a equipe
        </ButtonLink>
      </Empty>
    )
  }
  return (
    <div className="grid gap-10 xl:grid-cols-2">
      <DayGrid booking={booking} />
      <section aria-labelledby="horarios-do-dia">
        <h3 id="horarios-do-dia" aria-live="polite" className="titulo-3 mb-5 first-letter:uppercase">
          {formatDateLong(date)}
        </h3>
        <div className="space-y-6">
          {periods.map((period) => {
            const inPeriod = slots.filter((s) => s.start >= period.from && s.start < period.to)
            if (inPeriod.length === 0) return null
            return (
              <div key={period.label}>
                <h4 className="mb-2 text-cinza">{period.label}</h4>
                <ul className="grid grid-cols-4 gap-2">
                  {inPeriod.map((s) => (
                    <li key={s.start}>
                      <Link
                        to={booking.linkTo({ date, time: s.start, step: 'dados' })}
                        aria-current={s === slot || undefined}
                        className={cx(
                          'grid min-h-12 place-items-center rounded-fio border font-medium tabular-nums transition-[background-color,border-color,transform] duration-150 ease-corte active:scale-[0.97]',
                          s === slot ? 'border-ouro bg-ouro text-preto' : 'border-borda hover:border-ouro hover:bg-ouro/10',
                        )}
                      >
                        {formatTime(s.start)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

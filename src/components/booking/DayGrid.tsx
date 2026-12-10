import { Link } from 'react-router'
import { WEEKDAYS } from '@/domain/hours'
import { dayOfMonth, formatDateLong, formatMonth, weekdayOf } from '@/domain/time'
import { cx } from '@/lib/cx'
import type { Booking } from './useBooking'

/** Os próximos 31 dias em semanas. Dias sem vaga aparecem apagados e não são clicáveis. */
export function DayGrid({ booking }: { booking: Booking }) {
  const days = [...booking.days]
  const first = days[0]![0]
  const last = days.at(-1)![0]

  return (
    <section aria-labelledby="dias">
      <h3 id="dias" className="titulo-3 mb-5 first-letter:uppercase">
        {formatMonth(first) === formatMonth(last) ? formatMonth(first) : `${formatMonth(first)} e ${formatMonth(last)}`}
      </h3>
      <div aria-hidden="true" className="mb-2 grid grid-cols-7 gap-1 text-center text-sm text-cinza">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d.slice(0, 3)}</span>
        ))}
      </div>
      <ul className="grid grid-cols-7 gap-1">
        {days.map(([date, slots], i) => {
          const selected = date === booking.date
          const startColumn = i === 0 ? { gridColumnStart: weekdayOf(date) + 1 } : undefined
          const base = 'grid aspect-square min-h-11 w-full place-items-center rounded-fio tabular-nums'
          if (slots.length === 0) {
            return (
              <li key={date} style={startColumn}>
                <span className={cx(base, 'text-borda line-through decoration-1')}>
                  {dayOfMonth(date)}
                  <span className="sr-only"> sem horários</span>
                </span>
              </li>
            )
          }
          return (
            <li key={date} style={startColumn}>
              <Link
                to={booking.linkTo({ date, time: null, step: 'horario' })}
                replace
                preventScrollReset
                aria-current={selected ? 'date' : undefined}
                aria-label={`${formatDateLong(date)}, ${slots.length} ${slots.length === 1 ? 'horário livre' : 'horários livres'}`}
                className={cx(
                  base,
                  'border font-medium transition-[background-color,border-color,transform] duration-150 ease-corte active:scale-[0.95]',
                  selected ? 'border-ouro bg-ouro text-preto' : 'border-linha hover:border-ouro hover:bg-ouro/10',
                )}
              >
                {dayOfMonth(date)}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

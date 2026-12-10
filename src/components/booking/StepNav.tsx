import { Link } from 'react-router'
import { cx } from '@/lib/cx'
import { STEPS, type Step } from './params'
import type { Booking } from './useBooking'

const labels: Record<Step, string> = { servico: 'Serviço', barbeiro: 'Barbeiro', horario: 'Horário', dados: 'Dados' }

/** Etapas já preenchidas viram links para voltar e trocar. */
export function StepNav({ booking }: { booking: Booking }) {
  const current = STEPS.indexOf(booking.step)
  const reachable = STEPS.indexOf(booking.firstMissing)
  return (
    <nav aria-label="Etapas do agendamento">
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {STEPS.map((step, i) => {
          const classes = cx(
            'block border-t-4 pt-3 pb-2 text-[0.8125rem] leading-tight transition-colors sm:text-base',
            i <= current ? 'border-ouro' : 'border-linha',
            i === current ? 'font-semibold text-branco' : 'text-cinza',
          )
          const text = (
            <>
              <span className="tabular-nums">{i + 1}.</span> {labels[step]}
            </>
          )
          return (
            <li key={step} aria-current={i === current ? 'step' : undefined}>
              {i !== current && i <= reachable ? (
                <Link to={booking.linkTo({ step })} className={cx(classes, 'min-h-11 hover:text-branco')}>
                  {text}
                </Link>
              ) : (
                <span className={cx(classes, 'min-h-11')}>{text}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

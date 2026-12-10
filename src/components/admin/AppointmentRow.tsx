import { Phone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { findCut } from '@/data/cuts'
import { formatMoney } from '@/domain/money'
import { formatTime } from '@/domain/time'
import type { Appointment } from '@/domain/types'
import { formatPhone } from '@/domain/validation'
import { cx } from '@/lib/cx'
import { StatusBadge } from './StatusBadge'

interface AppointmentRowProps {
  appointment: Appointment
  disabled: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function AppointmentRow({ appointment: a, disabled, onConfirm, onCancel }: AppointmentRowProps) {
  const cut = findCut(a.cutSlug)
  const who = <span className="sr-only"> {a.clientName}, {formatTime(a.start)}</span>
  return (
    <li className="grid gap-x-6 gap-y-4 border-b border-linha py-5 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center">
      <div className="flex items-baseline justify-between sm:block">
        <p className="text-2xl font-semibold tabular-nums [font-stretch:110%]">{formatTime(a.start)}</p>
        <p className="text-[0.9375rem] text-cinza tabular-nums">até {formatTime(a.end)}</p>
      </div>
      <div className={cx('min-w-0', a.status === 'cancelled' && 'text-cinza')}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="titulo-3 break-words">{a.clientName}</h3>
          <StatusBadge status={a.status} />
        </div>
        <p className="mt-1">
          {a.serviceName}
          {cut && ` (${cut.name})`} com {a.barberName}, {formatMoney(a.priceCents)}
        </p>
        <p className="flex flex-wrap items-center gap-x-4 text-[0.9375rem] text-cinza">
          <a href={`tel:+55${a.clientPhone}`} className="inline-flex min-h-11 items-center gap-2 tabular-nums transition-colors hover:text-branco">
            <Phone aria-hidden="true" className="size-4" />
            {formatPhone(a.clientPhone)}
          </a>
          <span>Código {a.code}</span>
        </p>
      </div>
      <div className="flex gap-2 max-sm:*:flex-1">
        {a.status !== 'confirmed' && (
          <Button size="sm" disabled={disabled} onClick={onConfirm}>
            <span>
              {a.status === 'cancelled' ? 'Reabrir' : 'Confirmar'}
              {who}
            </span>
          </Button>
        )}
        {a.status !== 'cancelled' && (
          <Button size="sm" variant="danger" disabled={disabled} onClick={onCancel}>
            <span>
              Cancelar
              {who}
            </span>
          </Button>
        )}
      </div>
    </li>
  )
}

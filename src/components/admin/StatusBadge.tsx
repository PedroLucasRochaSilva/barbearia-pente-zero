import type { AppointmentStatus } from '@/domain/types'
import { cx } from '@/lib/cx'

const looks: Record<AppointmentStatus, { label: string; className: string }> = {
  pending: { label: 'Pendente', className: 'bg-ouro/15 text-ouro-claro' },
  confirmed: { label: 'Confirmado', className: 'bg-ok/15 text-ok' },
  cancelled: { label: 'Cancelado', className: 'bg-branco/8 text-cinza' },
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { label, className } = looks[status]
  return <span className={cx('inline-block rounded-fio px-2.5 py-1 text-sm font-medium', className)}>{label}</span>
}

import { Clock } from 'lucide-react'
import { Link } from 'react-router'
import { bookingUrl } from '@/components/booking/params'
import { Skeleton } from '@/components/ui/Feedback'
import { formatDateRelative, formatTime } from '@/domain/time'
import { useNextSlot } from '@/hooks/useNextSlot'

/** Atalho para o primeiro horário livre, calculado da agenda. */
export function NextSlot() {
  const { next, loading } = useNextSlot()
  if (loading) return <Skeleton className="h-12 w-72 bg-branco/10" />
  if (!next) return null

  return (
    <Link
      to={bookingUrl({ service: next.service.id, barber: next.barber.id, date: next.date, time: next.start, step: 'dados' })}
      className="group inline-flex min-h-12 items-center gap-3"
    >
      <Clock aria-hidden="true" className="size-5 shrink-0 text-ouro" />
      <span className="underline decoration-branco/40 decoration-1 underline-offset-4 transition-colors group-hover:decoration-ouro">
        Próximo horário livre: {formatDateRelative(next.date, next.today)}, {formatTime(next.start)}, com {next.barber.name}
      </span>
    </Link>
  )
}

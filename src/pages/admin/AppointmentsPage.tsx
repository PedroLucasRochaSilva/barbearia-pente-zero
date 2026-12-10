import { RefreshCw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { filterAppointments, useAgendaFilters } from '@/components/admin/agendaFilter'
import { AgendaFilters } from '@/components/admin/AgendaFilters'
import { AppointmentRow } from '@/components/admin/AppointmentRow'
import { DaySummary } from '@/components/admin/DaySummary'
import { DemoTools } from '@/components/admin/DemoTools'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Empty, LoadError, Loading, Skeleton } from '@/components/ui/Feedback'
import { business } from '@/config/business'
import { adminSeo } from '@/config/seo'
import { formatDateLong, formatDateRelative, formatTime, shopClock } from '@/domain/time'
import type { Appointment } from '@/domain/types'
import { useShopData } from '@/hooks/shopData'
import { useAppointments } from '@/hooks/useAppointments'
import { useSave } from '@/hooks/useSave'
import { useSeo } from '@/hooks/useSeo'

export function Component() {
  useSeo(adminSeo('Agenda'))
  const { refresh } = useShopData()
  const { data, failed, reload } = useAppointments()
  const filters = useAgendaFilters()
  const { save, saving } = useSave()
  const [cancelling, setCancelling] = useState<Appointment | null>(null)
  const today = shopClock(business.timeZone).date

  async function cancel(appointment: Appointment) {
    const done = await save((repo) => repo.setStatus(appointment.id, 'cancelled'), 'Agendamento cancelado. O horário voltou para a agenda.')
    if (done) setCancelling(null)
  }

  return (
    <>
      <AdminHeader title="Agenda">
        <Button variant="outline" size="sm" onClick={refresh}>
          <RefreshCw aria-hidden="true" className="size-4" />
          Atualizar
        </Button>
      </AdminHeader>
      {failed ? (
        <LoadError what="os agendamentos" onRetry={reload} />
      ) : !data ? (
        <Loading label="Carregando agendamentos…">
          <div className="space-y-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </Loading>
      ) : data.length === 0 ? (
        <Empty title="A agenda está vazia">
          <p>Os horários marcados no site aparecem aqui.</p>
          <ButtonLink to="/agendar" variant="outline" className="mt-5">
            Fazer um agendamento
          </ButtonLink>
        </Empty>
      ) : (
        <>
          <DaySummary appointments={data} today={today} />
          <AgendaFilters filters={filters} />
          <AgendaDays
            appointments={filterAppointments(data, filters.value, today)}
            today={today}
            renderRow={(a) => (
              <AppointmentRow
                key={a.id}
                appointment={a}
                disabled={saving}
                onConfirm={() => void save((repo) => repo.setStatus(a.id, 'confirmed'), `Horário de ${a.clientName} confirmado.`)}
                onCancel={() => setCancelling(a)}
              />
            )}
          />
        </>
      )}
      <DemoTools />

      {cancelling && (
        <Dialog title="Cancelar este agendamento?" onClose={() => setCancelling(null)}>
          <p>
            {cancelling.clientName}, {formatDateLong(cancelling.date)}, às {formatTime(cancelling.start)}, com{' '}
            {cancelling.barberName}.
          </p>
          <p className="mt-3 text-cinza">O horário volta a ficar livre no site. O cliente não recebe aviso automático.</p>
          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={() => setCancelling(null)}>
              Manter agendamento
            </Button>
            <Button variant="danger" busy={saving} onClick={() => void cancel(cancelling)}>
              Cancelar agendamento
            </Button>
          </div>
        </Dialog>
      )}
    </>
  )
}

interface AgendaDaysProps {
  appointments: Appointment[]
  today: string
  renderRow: (appointment: Appointment) => ReactNode
}

function AgendaDays({ appointments, today, renderRow }: AgendaDaysProps) {
  if (appointments.length === 0) return <Empty title="Nenhum agendamento com esses filtros">Mude o período ou o status.</Empty>
  const days = [...new Set(appointments.map((a) => a.date))]
  return (
    <div className="space-y-12">
      {days.map((date) => (
        <section key={date} aria-labelledby={`dia-${date}`}>
          <h2 id={`dia-${date}`} className="titulo-3 border-b border-borda pb-3 text-ouro first-letter:uppercase">
            {formatDateRelative(date, today)}
          </h2>
          <ul>{appointments.filter((a) => a.date === date).map(renderRow)}</ul>
        </section>
      ))}
    </div>
  )
}

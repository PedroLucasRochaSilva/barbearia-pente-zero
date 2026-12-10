import { CalendarPlus, Check } from 'lucide-react'
import { useLocation } from 'react-router'
import { DemoNotice } from '@/components/booking/DemoNotice'
import { Button, ButtonLink } from '@/components/ui/Button'
import { business } from '@/config/business'
import { pageSeo } from '@/config/seo'
import { findCut } from '@/data/cuts'
import { appointmentToIcs } from '@/domain/calendar'
import { formatMoney } from '@/domain/money'
import { formatDateLong, formatTime } from '@/domain/time'
import type { Appointment } from '@/domain/types'
import { useSeo } from '@/hooks/useSeo'
import { isDemoData } from '@/services'

function downloadCalendar(appointment: Appointment) {
  const url = URL.createObjectURL(new Blob([appointmentToIcs(appointment)], { type: 'text/calendar' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `agendamento-${appointment.code}.ics`
  link.click()
  URL.revokeObjectURL(url)
}

export function Component() {
  useSeo({ ...pageSeo['/agendar']!, title: `Horário reservado | ${business.name}` }, { noIndex: true })
  const { state } = useLocation() as { state: { appointment?: Appointment } | null }
  const appointment = state?.appointment

  if (!appointment) {
    return (
      <div className="faixa py-24 md:py-36">
        <h1 className="titulo-2">Nenhum agendamento para mostrar.</h1>
        <p className="mt-5 mb-8 text-lg text-cinza">Esta página só aparece logo depois de agendar.</p>
        <ButtonLink to="/agendar">Agendar horário</ButtonLink>
      </div>
    )
  }
  return <Confirmation appointment={appointment} />
}

function Confirmation({ appointment: a }: { appointment: Appointment }) {
  const cut = findCut(a.cutSlug)
  const rows = [
    { term: 'Serviço', text: a.serviceName },
    ...(cut ? [{ term: 'Corte', text: cut.name }] : []),
    { term: 'Barbeiro', text: a.barberName },
    { term: 'Nome', text: a.clientName },
    { term: 'Total', text: `${formatMoney(a.priceCents)}, pago na barbearia` },
    { term: 'Endereço', text: `${business.address.street}, ${business.address.district}` },
  ]
  return (
    <div className="faixa grid gap-x-16 gap-y-12 py-14 md:py-24 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="flex items-center gap-3 text-lg text-ok">
          <span className="grid size-8 place-items-center rounded-full bg-ok text-preto">
            <Check aria-hidden="true" className="size-5" strokeWidth={3} />
          </span>
          Horário reservado
        </p>
        <h1 className="titulo-1 mt-6 max-w-[16ch] first-letter:uppercase">
          {formatDateLong(a.date)}, às {formatTime(a.start)}
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-cinza">
          {isDemoData
            ? 'Este é um agendamento de teste. Ele já aparece na agenda do painel, onde dá para confirmar ou cancelar.'
            : 'A barbearia vai confirmar pelo telefone informado. Se precisar mudar algo, tenha o código em mãos.'}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => downloadCalendar(a)}>
            <CalendarPlus aria-hidden="true" className="size-5" />
            Salvar no calendário
          </Button>
          <ButtonLink to="/" variant="outline">
            Voltar ao início
          </ButtonLink>
        </div>
      </div>
      <div className="space-y-4 self-start lg:col-span-5">
        <div className="rounded-fio bg-grafite p-6 md:p-8">
          <p className="text-cinza">Código</p>
          <p className="mt-1 text-4xl font-semibold tracking-[0.08em] text-ouro [font-stretch:118%]" translate="no">
            {a.code}
          </p>
          <dl className="mt-6 space-y-3 border-t border-linha pt-6">
            {rows.map((r) => (
              <div key={r.term} className="grid grid-cols-[5.5rem_1fr] gap-3">
                <dt className="text-cinza">{r.term}</dt>
                <dd className="min-w-0 break-words">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <DemoNotice />
      </div>
    </div>
  )
}

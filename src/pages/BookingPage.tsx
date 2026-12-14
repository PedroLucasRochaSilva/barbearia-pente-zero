import { useEffect, useRef, useState } from 'react'
import { OfflineScreen } from '@/components/app/OfflineScreen'
import { BarberStep } from '@/components/booking/BarberStep'
import { DemoNotice } from '@/components/booking/DemoNotice'
import { DetailsStep } from '@/components/booking/DetailsStep'
import type { Step } from '@/components/booking/params'
import { ServiceStep } from '@/components/booking/ServiceStep'
import { StepNav } from '@/components/booking/StepNav'
import { Summary } from '@/components/booking/Summary'
import { TimeStep } from '@/components/booking/TimeStep'
import { useBooking } from '@/components/booking/useBooking'
import { LoadError, Loading, Notice, Skeleton } from '@/components/ui/Feedback'
import { pageSeo } from '@/config/seo'
import { useShopData } from '@/hooks/shopData'
import { useBusy } from '@/hooks/useBusy'
import { useSeo } from '@/hooks/useSeo'
import { useOnline } from '@/lib/appMode'
import { isDemoData } from '@/services'

const titles: Record<Step, string> = {
  servico: 'Qual serviço você quer?',
  barbeiro: 'Com quem?',
  horario: 'Que dia e horário?',
  dados: 'Quem vai sentar na cadeira?',
}

export function Component() {
  useSeo(pageSeo['/agendar']!)
  const { catalog, failed, reload } = useShopData()
  const busy = useBusy()
  const online = useOnline()
  const booking = useBooking(catalog, busy.data)
  const [client, setClient] = useState({ name: '', phone: '' })
  const heading = useRef<HTMLHeadingElement>(null)

  const ready = catalog !== undefined && busy.data !== undefined
  const { step } = booking

  // Ao trocar de etapa, leva o foco ao novo título para o teclado e o leitor de tela.
  const previousStep = useRef<Step | null>(null)
  useEffect(() => {
    if (!ready) return
    if (previousStep.current && previousStep.current !== step) heading.current?.focus({ preventScroll: true })
    previousStep.current = step
  }, [ready, step])

  return (
    <div className="faixa pt-8 pb-24 md:pt-14">
      <h1 className="mb-6 text-cinza">Agendar horário</h1>
      {!online && !isDemoData ? (
        <OfflineScreen what="ver os horários e agendar" />
      ) : failed || busy.failed ? (
        <LoadError
          what="a agenda"
          onRetry={() => {
            reload()
            busy.reload()
          }}
        />
      ) : !ready ? (
        <BookingSkeleton />
      ) : (
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <StepNav booking={booking} />
            <h2 ref={heading} tabIndex={-1} className="titulo-2 mt-8 mb-8 outline-none md:mt-12">
              {titles[step]}
            </h2>
            {booking.slotLost && (
              <div className="mb-8">
                <Notice tone="error">Esse horário não está mais livre. Escolha outro; o que você já preencheu foi mantido.</Notice>
              </div>
            )}
            {step === 'servico' && <ServiceStep booking={booking} />}
            {step === 'barbeiro' && <BarberStep booking={booking} />}
            {step === 'horario' && <TimeStep booking={booking} />}
            {step === 'dados' && (
              <DetailsStep booking={booking} client={client} onClientChange={setClient} />
            )}
          </div>
          <aside className="space-y-4 self-start lg:sticky lg:top-28">
            <Summary booking={booking} />
            <DemoNotice />
          </aside>
        </div>
      )}
    </div>
  )
}

function BookingSkeleton() {
  return (
    <Loading label="Carregando a agenda…">
      <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          <Skeleton className="mb-10 h-12" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-48" />
      </div>
    </Loading>
  )
}

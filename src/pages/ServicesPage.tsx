import { bookingUrl } from '@/components/booking/params'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink } from '@/components/ui/Button'
import { Empty, LoadError, Loading, Skeleton } from '@/components/ui/Feedback'
import { Photo } from '@/components/ui/Photo'
import { business } from '@/config/business'
import { pageSeo } from '@/config/seo'
import { formatMoney } from '@/domain/money'
import { formatDuration } from '@/domain/time'
import { useShopData } from '@/hooks/shopData'
import { useSeo } from '@/hooks/useSeo'

export function Component() {
  useSeo(pageSeo['/servicos']!)
  return (
    <>
      <PageHeader title="Serviços e preços">
        <p>
          O preço é o mesmo com qualquer barbeiro, e o pagamento é feito na barbearia.
          {business.isDemo && ' Os valores desta página são demonstrativos.'}
        </p>
      </PageHeader>
      <div className="faixa grid gap-x-16 gap-y-16 pb-24 md:pb-36 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ServiceList />
        </div>
        <div className="grid grid-cols-2 gap-4 self-start lg:sticky lg:top-28 lg:col-span-4 lg:grid-cols-1">
          <Photo name="navalha" alt="Barbeiro acerta o contorno do cabelo com navalha" sizes="(min-width: 64rem) 30vw, 50vw" className="aspect-4/5 w-full lg:aspect-square" />
          <Photo name="platinado" alt="Homem de barba longa com o topo do cabelo platinado em tom dourado" sizes="(min-width: 64rem) 30vw, 50vw" className="aspect-4/5 w-full lg:aspect-square" />
        </div>
      </div>
    </>
  )
}

function ServiceList() {
  const { catalog, failed, reload } = useShopData()
  if (failed) return <LoadError what="os serviços" onRetry={reload} />
  if (!catalog) {
    return (
      <Loading label="Carregando serviços…">
        <div className="space-y-4">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </Loading>
    )
  }

  const services = catalog.services.filter((s) => s.active)
  if (services.length === 0) return <Empty title="Nenhum serviço disponível no momento">Volte mais tarde.</Empty>

  return (
    <ul className="border-t border-linha">
      {services.map((s) => (
        <li key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 border-b border-linha py-6 md:grid-cols-[1fr_auto_auto] md:gap-x-10">
          <div className="min-w-0">
            <h2 className="titulo-3 text-2xl break-words">{s.name}</h2>
            <p className="mt-1 text-cinza">{s.description}</p>
            <p className="mt-1 text-[0.9375rem] text-cinza">{formatDuration(s.durationMin)}</p>
          </div>
          <p className="text-2xl font-semibold text-ouro tabular-nums [font-stretch:112%]">{formatMoney(s.priceCents)}</p>
          <ButtonLink to={bookingUrl({ service: s.id, step: 'barbeiro' })} variant="outline" className="col-span-2 md:col-span-1">
            <span>
              Agendar<span className="sr-only"> {s.name}</span>
            </span>
          </ButtonLink>
        </li>
      ))}
    </ul>
  )
}

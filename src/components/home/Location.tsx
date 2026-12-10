import { MapPin, MessageCircle } from 'lucide-react'
import { HoursList } from '@/components/shop/HoursList'
import { ButtonLink } from '@/components/ui/Button'
import { business } from '@/config/business'

const outline =
  'inline-flex min-h-14 items-center justify-center gap-2 rounded-fio border border-borda px-7 text-lg font-semibold transition-colors hover:border-branco hover:bg-branco/8'

export function Location() {
  const { address, email, whatsapp, name } = business
  const line = `${address.street}, ${address.district}, ${address.city} - ${address.region}`
  const map = `https://www.openstreetmap.org/search?query=${encodeURIComponent(line)}`
  const chat = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá, ${name}! Quero tirar uma dúvida.`)}`
    : null
  return (
    <section id="localizacao" aria-labelledby="local" className="secao border-t border-linha">
      <div className="faixa grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="local" className="titulo-2 max-w-[14ch]">
            Venha conhecer a cadeira.
          </h2>
          <address className="mt-8 flex gap-3 text-lg not-italic text-cinza">
            <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-ouro" />
            <span>
              {address.street}, {address.district}
              <br />
              {address.city}, {address.region}
              <br />
              <a href={`mailto:${email}`} className="underline decoration-borda underline-offset-4 hover:text-branco">
                {email}
              </a>
            </span>
          </address>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink to="/agendar" size="lg">
              Agendar horário
            </ButtonLink>
            <a href={map} target="_blank" rel="noreferrer" className={outline}>
              Ver no mapa<span className="sr-only"> (abre em outra aba)</span>
            </a>
            {chat && (
              <a href={chat} target="_blank" rel="noreferrer" className={outline}>
                <MessageCircle aria-hidden="true" className="size-5" />
                WhatsApp<span className="sr-only"> (abre em outra aba)</span>
              </a>
            )}
          </div>
          {!chat && business.isDemo && (
            <p className="mt-4 text-[0.9375rem] text-cinza">
              O botão de WhatsApp aparece quando o número for cadastrado em src/config/business.ts.
            </p>
          )}
        </div>
        <div className="border-t border-linha pt-10 lg:col-span-5 lg:col-start-8 lg:border-t-0 lg:pt-0">
          <h3 className="titulo-3 mb-6 text-ouro">Horário de funcionamento</h3>
          <HoursList />
        </div>
      </div>
    </section>
  )
}

import { MapPin } from 'lucide-react'
import { HoursList } from '@/components/shop/HoursList'
import { Photo } from '@/components/ui/Photo'
import { business } from '@/config/business'

export function About() {
  const { address, name } = business
  return (
    <section aria-labelledby="sobre" className="secao">
      <div className="faixa grid items-end gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="sobre" className="titulo-2 max-w-[20ch]">
            Pente zero é onde todo degradê começa.
          </h2>
          <div className="mt-8 max-w-[58ch] space-y-5 text-lg text-cinza">
            <p>
              Na {name}, a conversa vem antes da máquina. O barbeiro olha a sua referência, combina a altura do degradê e
              diz em quantos dias o corte vai pedir retoque.
            </p>
            <p>
              Cada cliente tem a cadeira só para si durante o tempo do serviço. Por isso a agenda mostra apenas horários em
              que o atendimento cabe inteiro.
            </p>
          </div>
          <div className="mt-12 grid gap-10 border-t border-linha pt-8 text-cinza sm:grid-cols-2">
            <HoursList />
            <p className="flex gap-3">
              <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0 text-ouro" />
              <span>
                {address.street}, {address.district}
                <br />
                {address.city}, {address.region}
              </span>
            </p>
          </div>
        </div>
        <Photo
          name="casa"
          alt="Barbeiro atende cliente sentado em cadeira preta, em um salão escuro"
          sizes="(min-width: 64rem) 38vw, 100vw"
          className="aspect-4/5 w-full lg:col-span-5"
        />
      </div>
    </section>
  )
}

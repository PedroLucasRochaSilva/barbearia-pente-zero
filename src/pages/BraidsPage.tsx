import { bookingUrl } from '@/components/booking/params'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'
import { pageSeo } from '@/config/seo'
import { braids, type Braid } from '@/data/trancas'
import { useSeo } from '@/hooks/useSeo'

const withPhotos = braids.filter((b) => b.photos.length > 0)
const textOnly = braids.filter((b) => b.photos.length === 0)

export function Component() {
  useSeo(pageSeo['/trancas']!)
  return (
    <>
      <PageHeader title="Tranças">
        <p>
          Nagô, box braids, twist, fulani, dreads e outras. O tempo na cadeira e o preço mudam com o comprimento e a espessura:
          combine com o barbeiro ao agendar.
        </p>
      </PageHeader>
      <div className="faixa pb-20 md:pb-28">
        <nav aria-label="Tipos de trança" className="flex flex-wrap gap-x-5 gap-y-2">
          {braids.map((b) => (
            <a
              key={b.slug}
              href={`#${b.slug}`}
              className="inline-flex min-h-11 items-center text-cinza underline decoration-borda underline-offset-4 transition-colors hover:text-branco"
            >
              {b.name}
            </a>
          ))}
        </nav>
        <div className="mt-14 space-y-20 md:space-y-28">
          {withPhotos.map((braid) => (
            <BraidSection key={braid.slug} braid={braid} />
          ))}
        </div>
      </div>
      <section aria-labelledby="mais-estilos" className="border-t border-linha py-20 md:py-28">
        <div className="faixa">
          <h2 id="mais-estilos" className="titulo-2">
            Também fazemos
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-3">
            {textOnly.map((braid) => (
              <article key={braid.slug} id={braid.slug} className="scroll-mt-24">
                <h3 className="titulo-3">{braid.name}</h3>
                <p className="mt-3 text-cinza">{braid.description}</p>
                <BraidFacts braid={braid} />
              </article>
            ))}
          </div>
          <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink to={bookingUrl({ service: 'trancas', step: 'barbeiro' })}>Agendar tranças</ButtonLink>
            <p className="text-cinza">A partir de R$ 120, cerca de 2 horas. Leve uma foto do estilo que você quer.</p>
          </div>
        </div>
      </section>
    </>
  )
}

function BraidSection({ braid }: { braid: Braid }) {
  return (
    <article id={braid.slug} aria-labelledby={`${braid.slug}-titulo`} className="scroll-mt-24 grid gap-x-16 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h2 id={`${braid.slug}-titulo`} className="titulo-2">
          {braid.name}
        </h2>
        <p className="mt-5 text-lg text-cinza">{braid.description}</p>
        <BraidFacts braid={braid} />
      </div>
      <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:col-span-8 lg:gap-4">
        {braid.photos.map((photo) => (
          <Photo
            key={photo.name}
            name={photo.name}
            alt={photo.alt}
            sizes="(min-width: 64rem) 20vw, (min-width: 40rem) 31vw, 48vw"
            className="aspect-4/5 w-full"
          />
        ))}
      </div>
    </article>
  )
}

function BraidFacts({ braid }: { braid: Braid }) {
  return (
    <dl className="mt-6 grid gap-4 text-[0.9375rem]">
      <div>
        <dt className="text-cinza">Dura</dt>
        <dd className="mt-1">{braid.lasts}</dd>
      </div>
      <div>
        <dt className="text-cinza">Cuidados</dt>
        <dd className="mt-1">{braid.care}</dd>
      </div>
    </dl>
  )
}

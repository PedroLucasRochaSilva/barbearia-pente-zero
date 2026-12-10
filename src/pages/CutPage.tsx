import { Link, useParams } from 'react-router'
import { bookingUrl } from '@/components/booking/params'
import { CutCard } from '@/components/cuts/CutCard'
import { CutFacts } from '@/components/cuts/CutFacts'
import { ButtonLink } from '@/components/ui/Button'
import { Comb, CombAxis } from '@/components/ui/Comb'
import { Photo } from '@/components/ui/Photo'
import { notFoundSeo, seoForCut } from '@/config/seo'
import { cuts, findCut, type Cut } from '@/data/cuts'
import { useSeo } from '@/hooks/useSeo'
import { Component as NotFound } from './NotFoundPage'

export function Component() {
  const { slug } = useParams()
  const cut = findCut(slug)
  useSeo(seoForCut(slug) ?? notFoundSeo)
  return cut ? <CutDetails cut={cut} /> : <NotFound />
}

function CutDetails({ cut }: { cut: Cut }) {
  const related = cuts.filter((c) => c.slug !== cut.slug && c.look === cut.look).slice(0, 3)
  return (
    <>
      <div className="faixa pt-8 pb-20 md:pt-12 md:pb-28">
        <Link to="/cortes" className="inline-flex min-h-11 items-center text-cinza underline decoration-borda underline-offset-4 transition-colors hover:text-branco">
          Todos os cortes
        </Link>
        <div className="mt-6 grid gap-x-16 gap-y-10 lg:grid-cols-12">
          <div className="grid grid-cols-2 items-start gap-3 lg:col-span-7 lg:gap-4">
            {cut.photos.map((photo, i) => (
              <Photo
                key={photo.name}
                name={photo.name}
                alt={photo.alt}
                priority={i === 0}
                sizes="(min-width: 64rem) 28vw, 50vw"
                className="aspect-4/5 w-full"
              />
            ))}
            <div className="col-span-2 mt-6">
              <Comb profile={cut.profile} label={cut.name} teeth={44} className="h-28 md:h-40" />
              <CombAxis className="mt-3" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <h1 className="titulo-2">{cut.name}</h1>
            <p className="mt-5 text-lg text-cinza">{cut.description}</p>
            <div className="my-8 flex flex-wrap gap-3">
              <ButtonLink to={bookingUrl({ service: 'corte-masculino', cut: cut.slug, step: 'barbeiro' })}>
                Agendar este corte
              </ButtonLink>
              <ButtonLink to={`/simulador?a=${cut.slug}`} variant="outline">
                Comparar
              </ButtonLink>
            </div>
            <CutFacts cut={cut} />
          </div>
        </div>
      </div>
      <section aria-labelledby="parecidos" className="border-t border-linha py-20 md:py-28">
        <div className="faixa">
          <h2 id="parecidos" className="titulo-2 mb-10">
            Outros de estilo {cut.look}
          </h2>
          <div className="grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => (
              <CutCard key={c.slug} cut={c} heading="h3" sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 48vw, 100vw" />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

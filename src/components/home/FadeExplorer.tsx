import { useState } from 'react'
import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui/Button'
import { Comb, CombAxis } from '@/components/ui/Comb'
import { ChoiceGroup } from '@/components/ui/Field'
import { Photo } from '@/components/ui/Photo'
import { cuts, findCut } from '@/data/cuts'

const options = [
  { value: 'low-fade', label: 'Low' },
  { value: 'mid-fade', label: 'Mid' },
  { value: 'high-fade', label: 'High' },
  { value: 'taper-fade', label: 'Taper' },
] as const

type Slug = (typeof options)[number]['value']

/** O momento da página: o pente muda de perfil conforme a altura do degradê. */
export function FadeExplorer() {
  const [slug, setSlug] = useState<Slug>('low-fade')
  const cut = findCut(slug) ?? cuts[0]!
  const photo = cut.photos[1]!

  return (
    <section aria-labelledby="degrades" className="secao bg-carvao">
      <div className="faixa grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="flex flex-col lg:col-span-8">
          <h2 id="degrades" className="titulo-2">
            Low, mid ou high? Veja no pente.
          </h2>
          <p className="mt-5 mb-8 max-w-[56ch] text-lg text-cinza">
            Cada dente mostra o comprimento do cabelo naquele ponto da cabeça. Onde o dente some, a máquina foi no zero.
          </p>
          <ChoiceGroup legend="Altura do degradê" name="degrade" value={slug} options={options} onChange={setSlug} />
          <div className="mt-12 lg:mt-auto lg:pt-12">
            <Comb profile={cut.profile} label={cut.name} teeth={44} className="h-44 md:h-64" />
            <CombAxis className="mt-3" />
          </div>
        </div>
        <div className="lg:col-span-4">
          <Photo
            key={photo.name}
            name={photo.name}
            alt={photo.alt}
            sizes="(min-width: 64rem) 30vw, 100vw"
            className="aspect-4/5 w-full opacity-100 transition-opacity duration-300 starting:opacity-0"
          />
          <div aria-live="polite" className="mt-5 min-h-28">
            <h3 className="titulo-3">
              <Link to={`/cortes/${cut.slug}`} className="inline-flex min-h-11 items-center underline decoration-borda underline-offset-4 transition-colors hover:decoration-ouro">
                {cut.name}
              </Link>
            </h3>
            <p className="mt-2 text-cinza">{cut.summary}</p>
          </div>
          <ButtonLink to={`/simulador?a=${slug}`} variant="outline" className="w-full">
            Comparar no simulador
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}

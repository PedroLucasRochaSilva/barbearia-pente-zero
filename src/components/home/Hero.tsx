import { useRef } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { useParallax } from '@/hooks/useParallax'
import { Photo } from '@/components/ui/Photo'
import { business } from '@/config/business'
import { srcSetOf } from '@/lib/photos'
import { NextSlot } from './NextSlot'

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const layer = useRef<HTMLPictureElement>(null)
  useParallax(section, layer, { percent: 8 })
  return (
    <section ref={section} className="relative isolate flex min-h-[calc(100svh-4.5rem-var(--moldura-app,0px))] flex-col justify-end overflow-hidden">
      {/* 10% de sobra em cima e embaixo: o parallax move a foto sem mostrar a borda. */}
      <picture ref={layer} className="absolute inset-x-0 -top-[10%] -bottom-[10%] -z-20 md:left-[18%]">
        <source media="(max-width: 47.99rem)" srcSet={srcSetOf('hero-retrato')} sizes="100vw" />
        <Photo
          name="hero"
          alt="Cliente de barba e degradê na cadeira enquanto o barbeiro finaliza o corte"
          sizes="(min-width: 48rem) 82vw, 100vw"
          priority
          className="size-full object-[50%_15%] md:object-[50%_30%]"
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#000_4%,rgb(0_0_0/0.78)_34%,transparent_68%)] md:bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.5)_38%,transparent_70%),linear-gradient(to_right,#000_18%,rgb(0_0_0/0.55)_34%,transparent_58%)]"
      />
      <div className="faixa animate-surgir pt-40 pb-10 md:pb-16">
        <h1 className="titulo-1 max-w-[13ch] uppercase">
          <span className="block">Seu estilo.</span>
          <span className="block text-ouro-claro">Sua identidade.</span>
        </h1>
        <p className="mt-5 max-w-[44ch] text-lg text-branco/85 md:mt-7">
          {business.tagline} Escolha o corte pela foto e reserve a cadeira pelo site.
        </p>
        <div className="mt-8 flex flex-col gap-x-8 gap-y-5 md:flex-row md:items-center">
          <ButtonLink to="/agendar" size="lg">
            Agendar horário
          </ButtonLink>
          <NextSlot />
        </div>
      </div>
    </section>
  )
}

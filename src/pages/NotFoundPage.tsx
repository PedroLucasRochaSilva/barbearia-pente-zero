import { ButtonLink } from '@/components/ui/Button'
import { notFoundSeo } from '@/config/seo'
import { useSeo } from '@/hooks/useSeo'

export function Component() {
  useSeo(notFoundSeo, { noIndex: true })
  return (
    <div className="faixa py-24 md:py-40">
      <h1 className="titulo-1 max-w-[14ch]">Essa página não existe.</h1>
      <p className="mt-6 max-w-[50ch] text-lg text-cinza">O endereço pode ter mudado. O catálogo e a agenda continuam aqui:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/cortes">Ver cortes</ButtonLink>
        <ButtonLink to="/agendar" variant="outline">
          Agendar horário
        </ButtonLink>
      </div>
    </div>
  )
}

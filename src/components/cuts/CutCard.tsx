import { Link } from 'react-router'
import { Comb } from '@/components/ui/Comb'
import { Photo } from '@/components/ui/Photo'
import type { Cut } from '@/data/cuts'

interface CutCardProps {
  cut: Cut
  sizes: string
  heading?: 'h2' | 'h3'
}

/** O cartão inteiro é clicável, com um único link para o teclado e o leitor de tela. */
export function CutCard({ cut, sizes, heading: Heading = 'h2' }: CutCardProps) {
  const photo = cut.photos[0]!
  return (
    <article className="group relative flex flex-col">
      <div className="overflow-hidden">
        <Photo
          name={photo.name}
          alt={photo.alt}
          sizes={sizes}
          className="aspect-4/5 w-full transition-transform duration-500 ease-corte group-has-[a:hover]:scale-[1.03]"
        />
      </div>
      <Comb profile={cut.profile} label={cut.name} teeth={36} className="h-10" />
      <div className="mt-4 flex flex-1 flex-col">
        <Heading className="titulo-3">{cut.name}</Heading>
        <p className="mt-2 text-cinza">{cut.summary}</p>
        <p className="mt-3 mb-3 text-[0.9375rem] text-cinza">
          Estilo <span className="text-branco">{cut.look}</span>, topo <span className="text-branco">{cut.top}</span>
        </p>
        <Link
          to={`/cortes/${cut.slug}`}
          className="mt-auto inline-flex min-h-11 items-center self-start font-semibold text-ouro underline decoration-transparent underline-offset-4 transition-colors after:absolute after:inset-0 hover:decoration-ouro"
        >
          Ver detalhes<span className="sr-only"> de {cut.name}</span>
        </Link>
      </div>
    </article>
  )
}

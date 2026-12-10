import { Photo } from '@/components/ui/Photo'
import { findCut } from '@/data/cuts'
import example from '@/data/leituraExemplo.gen.json'
import { FaceOverlay } from './FaceOverlay'

const points = Array.from({ length: example.points.length / 2 }, (_, i) => ({ x: example.points[i * 2]!, y: example.points[i * 2 + 1]! }))
const alt = findCut('crew-cut')!.photos.find((p) => p.name === example.foto)!.alt

/** Leitura de verdade, feita pelo mesmo modelo em uma foto do catálogo e guardada em leituraExemplo.gen.json. */
export function ExampleReading({ sizes, className }: { sizes: string; className?: string }) {
  return (
    <figure className={className}>
      <div className="relative overflow-hidden">
        <Photo name={example.foto} alt={alt} sizes={sizes} className="aspect-4/5 w-full" />
        <FaceOverlay points={points} width={example.width} height={example.height} />
      </div>
      <figcaption className="mt-3 text-[0.9375rem] text-cinza">
        Exemplo de leitura em uma foto do catálogo: rosto {example.formato}.
      </figcaption>
    </figure>
  )
}

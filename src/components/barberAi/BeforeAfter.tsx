import { useState } from 'react'
import { BlobImage } from '@/components/ui/BlobImage'
import type { Portrait } from '@/lib/faceVision'
import { PortraitCanvas } from './PortraitCanvas'

const tag = 'absolute top-3 rounded-fio bg-preto/75 px-2.5 py-1 text-sm'

/** Arraste ou use as setas do teclado: por baixo é um controle deslizante nativo. */
export function BeforeAfter({ portrait, after, cutName }: { portrait: Portrait; after: Blob; cutName: string }) {
  const [position, setPosition] = useState(50)
  return (
    <div className="relative overflow-hidden has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ouro-claro">
      <PortraitCanvas portrait={portrait} label="Antes: sua foto original" />
      <BlobImage
        blob={after}
        alt={`Depois: simulação de ${cutName} na sua foto`}
        className="absolute inset-0 size-full"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      />
      <span aria-hidden="true" className={`${tag} left-3`}>
        Antes
      </span>
      <span aria-hidden="true" className={`${tag} right-3`}>
        Depois
      </span>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ transform: `translateX(${position}%)` }}>
        <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-ouro" />
        <span className="absolute top-1/2 left-0 size-11 -translate-1/2 rounded-full border-2 border-ouro bg-preto/70" />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Comparar antes e depois"
        aria-valuetext={`${100 - position}% da simulação à mostra`}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  )
}

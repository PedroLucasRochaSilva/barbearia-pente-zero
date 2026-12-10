import { Check } from 'lucide-react'
import { BlobImage } from '@/components/ui/BlobImage'
import { Button } from '@/components/ui/Button'
import { STYLE_SLUGS } from '@/domain/barberAi/styles'
import { PORTRAIT } from '@/domain/barberAi/types'
import { cx } from '@/lib/cx'
import type { Portrait } from '@/lib/faceVision'
import { FaceOverlay } from './FaceOverlay'
import { PortraitCanvas } from './PortraitCanvas'
import { ScanLine } from './ScanLine'
import type { ScanStep, Shot } from './session'

interface ScanningProps {
  shot: Shot
  step: ScanStep
  portrait: Portrait | null
  onCancel: () => void
}

/** Cada linha acompanha uma etapa que está mesmo acontecendo. */
export function Scanning({ shot, step, portrait, onCancel }: ScanningProps) {
  const steps = [
    { id: 'modelos', label: 'Carregar os modelos de visão' },
    { id: 'foto', label: 'Encontrar o rosto e conferir a foto' },
    step === 'ia'
      ? { id: 'ia', label: 'Aguardar a análise do Claude' }
      : { id: 'medidas', label: `Medir proporções e comparar ${STYLE_SLUGS.length} cortes` },
  ]
  const active = steps.findIndex((s) => s.id === step)

  return (
    <div className="faixa grid items-center gap-x-16 gap-y-10 pt-10 pb-24 md:pt-14 lg:grid-cols-12">
      <div className="relative overflow-hidden bg-grafite max-lg:mx-auto max-lg:w-full max-lg:max-w-sm lg:col-span-5">
        {portrait ? (
          <>
            <PortraitCanvas portrait={portrait} label="Sua foto, com as medidas do rosto" />
            <FaceOverlay points={portrait.points} {...PORTRAIT} animated />
          </>
        ) : (
          <div className="aspect-4/5">
            <BlobImage blob={shot.file} alt="Sua foto" className="size-full object-contain opacity-60" />
          </div>
        )}
        <ScanLine />
      </div>
      <div className="lg:col-span-7">
        <h1 className="titulo-2">Analisando sua foto</h1>
        <ol className="mt-8 max-w-lg border-t border-linha">
          {steps.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === active ? 'step' : undefined}
              className={cx('flex min-h-14 items-center gap-4 border-b border-linha transition-colors duration-300', i > active ? 'text-cinza' : 'text-branco')}
            >
              <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center">
                {i < active && <Check className="size-5 text-ouro" />}
                {i === active && <span className="size-4 animate-girar rounded-full border-2 border-ouro border-r-transparent" />}
                {i > active && <span className="size-2 rounded-full bg-linha" />}
              </span>
              {s.label}
            </li>
          ))}
        </ol>
        <p role="status" className="sr-only">
          {steps[active]?.label}
        </p>
        <Button variant="ghost" className="mt-6 -ml-5" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}

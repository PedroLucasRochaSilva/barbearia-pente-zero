import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Loading, Notice, Skeleton } from '@/components/ui/Feedback'
import { CheckboxField, ChoiceGroup } from '@/components/ui/Field'
import { findCut } from '@/data/cuts'
import type { Recommendation } from '@/domain/barberAi/types'
import { BarberAiError, ERROR_TEXT, requestSimulation } from '@/lib/barberAiApi'
import type { Portrait } from '@/lib/faceVision'
import { blobFrom, composeSimulation, editInput } from '@/lib/hairEdit'
import { BeforeAfter } from './BeforeAfter'
import { PortraitCanvas } from './PortraitCanvas'
import { ScanLine } from './ScanLine'

interface SimulationPanelProps {
  portrait: Portrait
  ranking: readonly Recommendation[]
  /** `undefined` enquanto o servidor não respondeu. */
  available: boolean | undefined
  simulations: Readonly<Record<string, Blob>>
  onSimulated: (slug: string, image: Blob) => void
}

export function SimulationPanel(props: SimulationPanelProps) {
  // Sem o serviço ativo, a seção inteira some: um aviso de recurso quebrado não ajuda o cliente.
  if (props.available === false) return null
  return (
    <section aria-labelledby="simulacao" className="secao bg-carvao">
      <div className="faixa">
        <h2 id="simulacao" className="titulo-2">
          Veja o corte na sua foto
        </h2>
        <div className="mt-8">
          {props.available === undefined && (
            <Loading label="Verificando o simulador">
              <Skeleton className="h-40 w-full" />
            </Loading>
          )}
          {props.available && <Simulator {...props} />}
        </div>
      </div>
    </section>
  )
}

function Simulator({ portrait, ranking, simulations, onSimulated }: SimulationPanelProps) {
  const [slug, setSlug] = useState(ranking[0]!.slug)
  const [allowed, setAllowed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const run = useRef<AbortController>(undefined)
  useEffect(() => () => run.current?.abort(), [])

  const options = ranking.map((r) => ({ value: r.slug, label: findCut(r.slug)?.name ?? r.slug }))
  const name = findCut(slug)?.name ?? slug
  const result = simulations[slug]

  const simulate = async () => {
    const controller = new AbortController()
    run.current = controller
    setBusy(slug)
    setError(null)
    try {
      const { photo, mask, area } = editInput(portrait, slug)
      const { image, mimeType } = await requestSimulation({ consent: true, photo, mask, slug }, controller.signal)
      const composed = await composeSimulation(portrait, area, blobFrom(image, mimeType))
      if (!controller.signal.aborted) onSimulated(slug, composed)
    } catch (failure) {
      if (controller.signal.aborted) return
      console.error(failure)
      setError(failure instanceof BarberAiError ? ERROR_TEXT[failure.code] : 'A imagem gerada não abriu. Tente de novo.')
    } finally {
      if (!controller.signal.aborted) setBusy(null)
    }
  }

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-6">
        <ChoiceGroup
          legend="Corte para simular"
          name="simular"
          value={slug}
          options={options}
          onChange={(next) => {
            setSlug(next)
            setError(null)
          }}
        />
        <CheckboxField
          checked={allowed}
          onChange={(event) => setAllowed(event.target.checked)}
          label="Autorizo enviar o recorte da minha foto ao Gemini, do Google, para gerar as simulações."
          hint="O envio é criptografado e processado fora do Brasil. O site não guarda a foto nem a imagem gerada, e pede ao Google que não armazene o pedido; o Google ainda pode manter registros por tempo limitado para evitar abuso."
        />
        {error && <Notice tone="error">{error}</Notice>}
        <Button variant="outline" busy={busy !== null} disabled={!allowed || Boolean(result)} onClick={() => void simulate()}>
          {busy ? 'Gerando, pode levar até 1 minuto' : result ? 'Simulação pronta' : `Simular ${name}`}
        </Button>
      </div>
      <figure aria-live="polite" className="max-lg:mx-auto max-lg:w-full max-lg:max-w-md lg:col-span-5 lg:col-start-8">
        {result ? (
          <BeforeAfter key={slug} portrait={portrait} after={result} cutName={name} />
        ) : (
          <div className="relative overflow-hidden">
            <PortraitCanvas portrait={portrait} label="Sua foto original" />
            {busy === slug && <ScanLine />}
          </div>
        )}
        <figcaption className="mt-3 text-[0.9375rem] text-cinza">
          {result
            ? `Simulação de ${name} gerada por IA sobre a sua foto. O resultado real depende da textura e do comprimento do cabelo.`
            : 'Sua foto original. A simulação aparece aqui.'}
        </figcaption>
      </figure>
    </div>
  )
}

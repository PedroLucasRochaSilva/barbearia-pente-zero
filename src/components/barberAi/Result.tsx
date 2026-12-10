import { Button } from '@/components/ui/Button'
import { PORTRAIT, type Analysis } from '@/domain/barberAi/types'
import type { Portrait } from '@/lib/faceVision'
import { FaceOverlay } from './FaceOverlay'
import { Meter } from './Meter'
import { PortraitCanvas } from './PortraitCanvas'
import { RankingItem } from './RankingItem'
import { SimulationPanel } from './SimulationPanel'

interface ResultProps {
  portrait: Portrait
  analysis: Analysis
  simulationAvailable: boolean | undefined
  simulations: Readonly<Record<string, Blob>>
  onSimulated: (slug: string, image: Blob) => void
  onAgain: () => void
  onErase: () => void
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function Result({ portrait, analysis, simulationAvailable, simulations, onSimulated, onAgain, onErase }: ResultProps) {
  const local = analysis.engine === 'regras'
  return (
    <>
      <div className="faixa grid gap-x-16 gap-y-10 pt-10 pb-20 md:pt-14 md:pb-28 lg:grid-cols-12">
        <div className="max-lg:mx-auto max-lg:w-full max-lg:max-w-sm lg:col-span-5">
          <div className="relative overflow-hidden">
            <PortraitCanvas portrait={portrait} label="Foto analisada, com as medidas do rosto" />
            <FaceOverlay points={portrait.points} {...PORTRAIT} />
          </div>
        </div>
        <div className="lg:col-span-7">
          <h1>
            <span className="block text-lg text-cinza">Formato predominante do rosto</span>
            <span className="titulo-1 mt-2 block text-ouro-claro">{capitalize(analysis.shape)}</span>
          </h1>
          <p className="mt-5 max-w-[56ch] text-lg">{analysis.summary}</p>
          {local && (
            <div className="mt-8 max-w-md">
              <h2 className="font-semibold">Proximidade com cada formato</h2>
              <ul className="mt-3 space-y-3">
                {portrait.reading.shapes.slice(0, 3).map(({ shape, weight }, i) => (
                  <li key={shape} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-[0.9375rem]">
                    <span>{capitalize(shape)}</span>
                    <Meter value={weight * 100} delay={i * 0.08} />
                    <span className="text-right tabular-nums">{Math.round(weight * 100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <h2 className="mt-10 font-semibold">O que foi observado</h2>
          <dl className="mt-3 grid gap-x-10 border-t border-linha sm:grid-cols-2">
            {analysis.observations.map(({ label, text }) => (
              <div key={label} className="border-b border-linha py-3 text-[0.9375rem]">
                <dt className="text-cinza">{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-[62ch] text-[0.9375rem] text-cinza">
            {local
              ? 'Medido no seu aparelho com o MediaPipe, sem enviar a foto. O formato e a lista vêm das medidas e de regras de visagismo, não de uma IA generativa.'
              : 'Análise feita pelo Claude, da Anthropic, a partir do recorte da foto e das medidas do seu aparelho. Pode conter erros.'}
          </p>
        </div>
      </div>

      <section aria-labelledby="ranking" className="secao border-t border-linha">
        <div className="faixa">
          <h2 id="ranking" className="titulo-2">
            Os cinco cortes para você
          </h2>
          <p className="mt-4 max-w-[58ch] text-lg text-cinza">
            A compatibilidade é uma estimativa estética, não uma medida científica. Use como ponto de partida para a
            conversa com o barbeiro.
          </p>
          <ol className="mt-8 border-t border-linha">
            {analysis.ranking.map((item, i) => (
              <RankingItem key={item.slug} item={item} first={i === 0} />
            ))}
          </ol>
        </div>
      </section>

      <SimulationPanel
        portrait={portrait}
        ranking={analysis.ranking}
        available={simulationAvailable}
        simulations={simulations}
        onSimulated={onSimulated}
      />

      <div className="faixa flex flex-wrap items-center gap-x-10 gap-y-6 py-16">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="uppercase" onClick={onAgain}>
            Encontrar meu próximo corte
          </Button>
          <Button variant="danger" onClick={onErase}>
            Apagar foto e resultado
          </Button>
        </div>
        <p className="max-w-[52ch] text-[0.9375rem] text-cinza">
          O primeiro botão volta às perguntas com a mesma foto. A foto e o resultado existem só nesta aba: recarregar ou
          fechar também apaga.
        </p>
      </div>
    </>
  )
}

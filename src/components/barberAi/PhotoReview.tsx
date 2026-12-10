import { Camera } from 'lucide-react'
import { useState } from 'react'
import { lookOptions, topOptions, upkeepOptions } from '@/components/cuts/preferenceOptions'
import { BlobImage } from '@/components/ui/BlobImage'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Feedback'
import { CheckboxField, ChoiceGroup } from '@/components/ui/Field'
import { ISSUE_TEXT } from '@/domain/barberAi/quality'
import { HAIR_TYPES, NO_PREFERENCES, type ClientPreferences } from '@/domain/barberAi/types'
import { PhotoPicker } from './PhotoPicker'
import type { Problem, Shot } from './session'

const hairOptions = HAIR_TYPES.map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }))

interface PhotoReviewProps {
  shot: Shot
  problem: Problem | null
  preferences: ClientPreferences
  /** O servidor tem a análise por IA ligada. */
  aiAvailable: boolean
  onPreferences: (preferences: ClientPreferences) => void
  onAnalyze: (shareWithAi: boolean) => void
  onCamera: () => void
  onPick: (file: File) => void
  onErase: () => void
}

export function PhotoReview({ shot, problem, preferences, aiAvailable, onPreferences, onAnalyze, onCamera, onPick, onErase }: PhotoReviewProps) {
  const [share, setShare] = useState(false)
  const set = (change: Partial<ClientPreferences>) => onPreferences({ ...preferences, ...change })

  return (
    <div className="faixa grid gap-x-16 gap-y-10 pt-10 pb-24 md:pt-14 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="aspect-4/5 bg-grafite max-lg:mx-auto max-lg:max-h-[55svh]">
          <BlobImage blob={shot.file} alt="Foto que você escolheu" className="size-full object-contain" />
        </div>
        <div className="mt-4 flex flex-wrap gap-3 max-lg:justify-center">
          <Button size="sm" variant="outline" onClick={onCamera}>
            <Camera aria-hidden="true" className="size-5" />
            Tirar outra
          </Button>
          <PhotoPicker size="sm" variant="outline" onPick={onPick}>
            Escolher outra
          </PhotoPicker>
          <Button size="sm" variant="ghost" onClick={onErase}>
            Apagar foto
          </Button>
        </div>
      </div>
      <div className="lg:col-span-7">
        <h1 className="titulo-2">Confira a foto antes de analisar</h1>
        {problem ? (
          <div className="mt-6">
            <Notice tone="error">
              {'text' in problem ? (
                <p>{problem.text}</p>
              ) : (
                <>
                  <p className="font-semibold">Esta foto não serve para a análise. Tire ou escolha outra.</p>
                  <ul className="mt-2 space-y-1">
                    {problem.issues.map((issue) => (
                      <li key={issue}>
                        {ISSUE_TEXT[issue].title}. {ISSUE_TEXT[issue].fix}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Notice>
          </div>
        ) : (
          <p className="mt-4 max-w-[52ch] text-cinza">
            Rosto de frente, nítido e bem iluminado? As perguntas abaixo são opcionais e ajustam as sugestões.
          </p>
        )}
        <div className="mt-8 space-y-7">
          <ChoiceGroup legend="Seu tipo de cabelo" name="cabelo" value={preferences.hair} options={hairOptions} onChange={(hair) => set({ hair })} />
          <ChoiceGroup legend="Com que frequência você corta?" name="frequencia" value={preferences.upkeep} options={upkeepOptions} onChange={(upkeep) => set({ upkeep })} />
          <ChoiceGroup legend="Comprimento do topo" name="topo" value={preferences.top} options={topOptions} onChange={(top) => set({ top })} />
          <ChoiceGroup legend="Estilo" name="visual" value={preferences.look} options={lookOptions} onChange={(look) => set({ look })} />
        </div>
        {Object.values(preferences).some(Boolean) && (
          <Button variant="ghost" size="sm" className="mt-4 -ml-4" onClick={() => onPreferences(NO_PREFERENCES)}>
            Limpar respostas
          </Button>
        )}
        <div className="mt-8 max-w-[64ch] border-t border-linha pt-6">
          {aiAvailable ? (
            <CheckboxField
              checked={share}
              onChange={(event) => setShare(event.target.checked)}
              label="Quero a análise por IA e autorizo enviar o recorte da minha foto, as medidas e as respostas acima ao Claude, da Anthropic."
              hint="O envio é criptografado, processado fora do Brasil e usado só para este resultado. O site não guarda a foto; a Anthropic pode reter o conteúdo por até 30 dias, ou mais se a lei ou a segurança do serviço exigir. Sem marcar, a análise é feita no seu aparelho e nada é enviado."
            />
          ) : (
            <p className="text-[0.9375rem] text-cinza">
              A análise é feita no seu aparelho: a foto não é enviada nem guardada. No primeiro uso, o navegador baixa os
              modelos de visão, o que pode levar alguns segundos.
            </p>
          )}
        </div>
        <Button size="lg" className="mt-6 uppercase max-sm:w-full" onClick={() => onAnalyze(aiAvailable && share)}>
          Encontrar meu próximo corte
        </Button>
      </div>
    </div>
  )
}

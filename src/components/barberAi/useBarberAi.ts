import { useEffect, useRef, useState } from 'react'
import { analyzeLocally } from '@/domain/barberAi/recommend'
import type { AnalysisResponse, ClientPreferences } from '@/domain/barberAi/types'
import { BarberAiError, ERROR_TEXT, requestAnalysis } from '@/lib/barberAiApi'
import { portraitJpeg } from '@/lib/hairEdit'
import { EMPTY_SESSION, readSession, resumable, saveSession, type Session, type Shot, type Stage } from './session'

/** Tempo para o cliente ver as medidas desenhadas sobre o próprio rosto. */
const MEASURES_MS = 2600

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function useBarberAi() {
  const [session, setSession] = useState(readSession)
  const run = useRef<AbortController>(undefined)

  useEffect(() => saveSession(resumable(session)), [session])
  useEffect(() => () => run.current?.abort(), [])

  const update = (change: Partial<Session>) => setSession((s) => ({ ...s, ...change }))
  const go = (stage: Stage) => {
    run.current?.abort()
    update({ stage })
  }

  /** `shareWithAi`: o cliente autorizou enviar a foto. Sem isso, nada sai do aparelho. */
  async function analyze(shot: Shot, preferences: ClientPreferences, shareWithAi: boolean) {
    run.current?.abort()
    const controller = new AbortController()
    run.current = controller
    const { signal } = controller
    const show = (stage: Stage) => {
      if (!signal.aborted) update({ stage })
    }
    try {
      show({ name: 'analisando', step: 'modelos', portrait: null })
      const { checkPhoto, loadModels } = await import('@/lib/faceVision')
      await loadModels()
      if (signal.aborted) return
      show({ name: 'analisando', step: 'foto', portrait: null })
      // A detecção ocupa a tela por um instante: deixa o texto acima aparecer antes.
      await pause(60)
      const check = await checkPhoto(shot.file, shot.source, shot.extras)
      if (!check.ok) return show({ name: 'foto', problem: { issues: check.issues } })
      if (signal.aborted) return

      const { portrait } = check
      show({ name: 'analisando', step: shareWithAi ? 'ia' : 'medidas', portrait })
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      const shown = pause(still ? 0 : MEASURES_MS)
      let response: AnalysisResponse
      if (shareWithAi) {
        response = await requestAnalysis({ consent: true, photo: portraitJpeg(portrait), reading: portrait.reading, preferences }, signal)
      } else {
        response = { status: 'ok', analysis: analyzeLocally(portrait.reading, preferences) }
      }
      await shown
      if (response.status === 'refazer') return show({ name: 'foto', problem: { text: response.message } })
      show({ name: 'resultado', portrait, analysis: response.analysis })
    } catch (error) {
      if (signal.aborted) return
      console.error(error)
      const text =
        error instanceof BarberAiError
          ? `${ERROR_TEXT[error.code]} Se preferir, deixe o envio desmarcado e use a análise feita no aparelho.`
          : 'Não foi possível carregar a análise. Confira sua conexão e tente de novo.'
      show({ name: 'foto', problem: { text } })
    }
  }

  return {
    ...session,
    go,
    analyze,
    /** Foto nova: simulações da anterior não servem mais. */
    choose: (shot: Shot) => {
      run.current?.abort()
      update({ shot, simulations: {}, stage: { name: 'foto', problem: null } })
    },
    setPreferences: (preferences: ClientPreferences) => update({ preferences }),
    addSimulation: (slug: string, image: Blob) => setSession((s) => ({ ...s, simulations: { ...s.simulations, [slug]: image } })),
    erase: () => {
      run.current?.abort()
      setSession(EMPTY_SESSION)
    },
  }
}

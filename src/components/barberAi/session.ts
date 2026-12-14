import type { PhotoSource } from '@/domain/barberAi/geometry'
import type { QualityIssue } from '@/domain/barberAi/quality'
import { NO_PREFERENCES, type Analysis, type ClientPreferences } from '@/domain/barberAi/types'
import type { Portrait } from '@/lib/faceVision'

export interface Shot {
  file: Blob
  source: PhotoSource
  /** Mais quadros tirados logo depois pela câmera do site, na mesma pose. Só servem para medir de novo. */
  extras?: readonly Blob[]
}

export type Problem = { issues: QualityIssue[] } | { text: string }

export type ScanStep = 'modelos' | 'foto' | 'medidas' | 'ia'

export type Stage =
  | { name: 'inicio' }
  | { name: 'camera' }
  | { name: 'foto'; problem: Problem | null }
  | { name: 'analisando'; step: ScanStep; portrait: Portrait | null }
  | { name: 'resultado'; portrait: Portrait; analysis: Analysis }

export interface Session {
  stage: Stage
  shot: Shot | null
  preferences: ClientPreferences
  /** Imagens já geradas, por corte: não se paga duas vezes pela mesma. */
  simulations: Readonly<Record<string, Blob>>
}

export const EMPTY_SESSION: Session = { stage: { name: 'inicio' }, shot: null, preferences: NO_PREFERENCES, simulations: {} }

/**
 * Só na memória da aba: permite ir ao agendamento e voltar sem repetir a análise.
 * Recarregar, fechar a aba ou apagar pelo botão elimina tudo.
 */
let current = EMPTY_SESSION

export const readSession = () => current

export function saveSession(session: Session) {
  current = session
}

/** Como a tela deve reabrir: a câmera não liga sozinha e uma análise interrompida volta para a foto. */
export function resumable(session: Session): Session {
  const { stage } = session
  if (stage.name === 'camera') return { ...session, stage: session.shot ? { name: 'foto', problem: null } : { name: 'inicio' } }
  if (stage.name === 'analisando') return { ...session, stage: { name: 'foto', problem: null } }
  return session
}

export const openWithCamera = () => saveSession({ ...EMPTY_SESSION, stage: { name: 'camera' } })
export const openWithFile = (file: File) =>
  saveSession({ ...EMPTY_SESSION, shot: { file, source: 'arquivo' }, stage: { name: 'foto', problem: null } })

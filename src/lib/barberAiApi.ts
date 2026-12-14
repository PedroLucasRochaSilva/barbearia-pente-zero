import { isNativeApp } from '@/lib/appMode'
import type {
  AnalysisRequest,
  AnalysisResponse,
  ServerError,
  ServerStatus,
  SimulationRequest,
  SimulationResponse,
} from '@/domain/barberAi/types'

const API = '/api/barber-ai'
const OFF: ServerStatus = { analysis: false, simulation: false }

export class BarberAiError extends Error {
  readonly code: ServerError

  constructor(code: ServerError) {
    super(code)
    this.code = code
  }
}

export const ERROR_TEXT: Record<ServerError, string> = {
  'nao-configurado': 'Este recurso não está ativo na barbearia agora.',
  'pedido-invalido': 'A foto não chegou como esperado. Escolha a imagem de novo.',
  origem: 'O pedido foi bloqueado. Abra o site pelo endereço oficial e tente de novo.',
  limite: 'Você fez muitos pedidos seguidos. Espere alguns minutos e tente de novo.',
  recusado: 'A IA não aceitou gerar um resultado para esta foto. Tente outra imagem.',
  demora: 'A IA demorou demais para responder. Tente de novo.',
  indisponivel: 'A IA não está disponível agora. Tente de novo mais tarde.',
}

const isJson = (response: Response) => response.headers.get('content-type')?.includes('application/json') ?? false

/** Hospedagem sem a função devolve o HTML do site neste endereço: conta como não configurado. */
export async function getServerStatus(): Promise<ServerStatus> {
  // O APK não tem servidor: a IA paga fica desligada, sem sequer perguntar.
  if (isNativeApp()) return OFF
  try {
    const response = await fetch(`${API}/status`)
    return response.ok && isJson(response) ? ((await response.json()) as ServerStatus) : OFF
  } catch {
    return OFF
  }
}

async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new BarberAiError('indisponivel')
  }
  if (!isJson(response)) throw new BarberAiError(response.ok ? 'nao-configurado' : 'indisponivel')
  const data = (await response.json()) as T | { error: ServerError }
  if (!response.ok) {
    const code = (data as { error: ServerError }).error
    throw new BarberAiError(code in ERROR_TEXT ? code : 'indisponivel')
  }
  return data as T
}

export const requestAnalysis = (body: AnalysisRequest, signal?: AbortSignal) => post<AnalysisResponse>('analise', body, signal)
export const requestSimulation = (body: SimulationRequest, signal?: AbortSignal) => post<SimulationResponse>('simulacao', body, signal)

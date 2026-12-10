import { z } from 'zod'
import { STYLE_SLUGS } from '../src/domain/barberAi/styles.ts'
import {
  FACE_SHAPES,
  HAIR_TYPES,
  PORTRAIT,
  type AnalysisRequest,
  type ServerStatus,
  type SimulationRequest,
} from '../src/domain/barberAi/types.ts'
import { analyzeWithClaude, DEFAULT_MODEL } from './analysis.ts'
import { ApiFailure } from './errors.ts'
import { inspectImage, type ImageInfo } from './images.ts'
import { simulateWithGemini } from './simulation.ts'

export const API_PATH = '/api/barber-ai'

/**
 * Nomes próprios, e não ANTHROPIC_API_KEY ou GEMINI_API_KEY: a máquina ou a hospedagem pode ter essas
 * preenchidas para outra coisa, e o site passaria a gastar sem ninguém ter autorizado.
 */
export interface ServerEnv {
  BARBER_AI_CLAUDE_KEY?: string
  BARBER_AI_CLAUDE_MODEL?: string
  BARBER_AI_GEMINI_KEY?: string
}

const MAX_BODY = 2_000_000
/** Abaixo dos 60 s da função, para dar tempo de responder com um erro que a tela entende. */
const TIMEOUT_MS = 52_000
const WINDOW_MS = 10 * 60_000
const MAX_PER_WINDOW = { analise: 6, simulacao: 12 } as const
type Action = keyof typeof MAX_PER_WINDOW

const portrait = (type: ImageInfo['type']) =>
  z.base64().refine((data) => {
    const info = inspectImage(data)
    return info?.type === type && info.width === PORTRAIT.width && info.height === PORTRAIT.height
  })

const ratio = z.number().min(0).max(5)

const AnalysisBody: z.ZodType<AnalysisRequest> = z.object({
  consent: z.literal(true),
  photo: portrait('image/jpeg'),
  reading: z.object({
    metrics: z.object({ length: ratio, forehead: ratio, jaw: ratio, chin: ratio, jawAngle: z.number().min(0).max(180) }),
    shapes: z.array(z.object({ shape: z.enum(FACE_SHAPES), weight: z.number().min(0).max(1) })).length(FACE_SHAPES.length),
    hair: z.object({
      visible: z.boolean(),
      foreheadHeight: ratio.nullable(),
      topVolume: ratio,
      sideVolume: ratio,
      belowChin: z.boolean(),
    }),
  }),
  preferences: z.object({
    hair: z.enum(HAIR_TYPES).nullable(),
    upkeep: z.enum(['baixa', 'média', 'alta']).nullable(),
    top: z.enum(['curto', 'médio', 'longo']).nullable(),
    look: z.enum(['clássico', 'atual', 'marcante']).nullable(),
  }),
})

const SimulationBody: z.ZodType<SimulationRequest> = z.object({
  consent: z.literal(true),
  photo: portrait('image/jpeg'),
  mask: portrait('image/png'),
  slug: z.enum(STYLE_SLUGS),
})

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })

/** Lê no máximo MAX_BODY bytes, sem confiar no Content-Length. */
async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const decoder = new TextDecoder()
  let text = ''
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY) throw new ApiFailure('pedido-invalido', 'Corpo grande demais')
    text += decoder.decode(chunk, { stream: true })
  }
  let data: unknown
  try {
    data = JSON.parse(text + decoder.decode())
  } catch {
    throw new ApiFailure('pedido-invalido', 'JSON inválido')
  }
  const parsed = schema.safeParse(data)
  // Só o nome do campo vai para o log, nunca o valor.
  if (!parsed.success) throw new ApiFailure('pedido-invalido', `Campo inválido: ${parsed.error.issues[0]?.path.join('.')}`)
  return parsed.data
}

/** Outro site não pode gastar a cota desta barbearia pelo navegador de quem o visita. */
function requireSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== new URL(request.url).host) throw new ApiFailure('origem')
}

export interface HandlerOptions {
  fetch?: typeof fetch
  now?: () => number
  log?: (message: string) => void
}

/** API do Barber AI, no formato padrão da Web: roda no Vite, no Netlify ou em qualquer servidor Node. */
export function createBarberAi(env: ServerEnv, { fetch, now = Date.now, log = console.error }: HandlerOptions = {}) {
  const claudeKey = env.BARBER_AI_CLAUDE_KEY?.trim()
  const geminiKey = env.BARBER_AI_GEMINI_KEY?.trim()
  const model = env.BARBER_AI_CLAUDE_MODEL?.trim() || DEFAULT_MODEL

  const hits = new Map<string, number[]>()
  const limit = (action: Action, ip: string) => {
    const since = now() - WINDOW_MS
    for (const [key, times] of hits) if (times.at(-1)! <= since) hits.delete(key)
    const key = `${action} ${ip}`
    const recent = (hits.get(key) ?? []).filter((time) => time > since)
    if (recent.length >= MAX_PER_WINDOW[action]) throw new ApiFailure('limite')
    hits.set(key, [...recent, now()])
  }

  async function route(request: Request, ip: string): Promise<Response> {
    const path = new URL(request.url).pathname
    if (path === `${API_PATH}/status` && request.method === 'GET') {
      return json({ analysis: Boolean(claudeKey), simulation: Boolean(geminiKey) } satisfies ServerStatus)
    }
    const action = (['analise', 'simulacao'] as const).find((name) => path === `${API_PATH}/${name}`)
    if (!action) return json({ error: 'pedido-invalido' }, 404)
    if (request.method !== 'POST') return json({ error: 'pedido-invalido' }, 405)

    requireSameOrigin(request)
    const apiKey = action === 'analise' ? claudeKey : geminiKey
    if (!apiKey) throw new ApiFailure('nao-configurado')
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)])
    if (action === 'analise') {
      const body = await readBody(request, AnalysisBody)
      limit(action, ip)
      return json(await analyzeWithClaude(body, signal, { apiKey, model, fetch }))
    }
    const body = await readBody(request, SimulationBody)
    limit(action, ip)
    return json(await simulateWithGemini(body, signal, { apiKey, fetch }))
  }

  return async (request: Request, ip: string): Promise<Response> => {
    try {
      return await route(request, ip)
    } catch (error) {
      const failure = error instanceof ApiFailure ? error : new ApiFailure('indisponivel', error instanceof Error ? error.name : 'erro')
      if (failure.status >= 500 && failure.code !== 'nao-configurado') log(`[barber-ai] ${failure.message}`)
      return json({ error: failure.code }, failure.status)
    }
  }
}

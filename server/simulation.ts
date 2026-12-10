import { STYLE_GUIDES } from '../src/domain/barberAi/styles.ts'
import { PORTRAIT, type SimulationRequest, type SimulationResponse } from '../src/domain/barberAi/types.ts'
import { ApiFailure, reasonOf } from './errors.ts'
import { inspectImage } from './images.ts'

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MODEL = 'gemini-nano-banana-3'

interface Interaction {
  status?: string
  steps?: { type?: string; content?: { type?: string; data?: string }[] }[]
}

export const editPrompt = (slug: string) =>
  [
    'Edit only the hair of the person in the base image, inside the white area of the mask.',
    `New haircut: ${STYLE_GUIDES[slug]!.edit}.`,
    'Keep the same person: do not change the face, skin, ears, beard, expression, head shape, clothes or framing.',
    'Keep the natural hair color and texture, the original lighting direction, shadows, focus and grain.',
    'Where the new haircut is shorter than the current hair, show the scalp or the original background behind it.',
    'Photorealistic result, no text, no added objects.',
  ].join(' ')

export interface GeminiOptions {
  apiKey: string
  /** Trocado nos testes. */
  fetch?: typeof fetch
}

export async function simulateWithGemini(
  { photo, mask, slug }: Omit<SimulationRequest, 'consent'>,
  signal: AbortSignal,
  { apiKey, fetch: send = fetch }: GeminiOptions,
): Promise<SimulationResponse> {
  const image = (data: string, mimeType: string, role: 'base_image' | 'mask') => ({
    type: 'image',
    mime_type: mimeType,
    data,
    annotations: [{ type: 'image_metadata', reference_type: role }],
  })
  let body: Interaction
  try {
    const response = await send(ENDPOINT, {
      method: 'POST',
      signal,
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({
        model: MODEL,
        input: [image(photo, 'image/jpeg', 'base_image'), image(mask, 'image/png', 'mask'), { type: 'text', text: editPrompt(slug) }],
        response_modalities: ['text', 'image'],
        generation_config: { thinking_level: 'medium' },
        response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '4:5', image_size: '1K' },
        // O padrão da API guarda a interação por semanas.
        store: false,
      }),
    })
    if (!response.ok) {
      const details: unknown = await response.json().catch(() => null)
      throw new ApiFailure('indisponivel', `Gemini: HTTP ${response.status} ${reasonOf(response.status, details)}`)
    }
    body = (await response.json()) as Interaction
  } catch (error) {
    if (error instanceof ApiFailure) throw error
    if (signal.aborted) throw new ApiFailure('demora', 'Gemini: tempo esgotado')
    throw new ApiFailure('indisponivel', `Gemini: ${error instanceof Error ? error.name : 'erro desconhecido'}`)
  }

  const data = body.steps
    ?.filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .findLast((part) => part.type === 'image' && part.data)?.data
  const info = data ? inspectImage(data) : null
  // Resposta sem imagem é o que a API devolve quando os filtros dela barram o pedido.
  if (!data || !info) throw new ApiFailure('recusado', `Gemini: sem imagem (${body.status ?? 'sem status'})`)
  // Em outra proporção, o cabelo não encaixaria na foto. Em 4:5 a API devolve 928x1152, quase igual ao retrato.
  const stretch = info.width / info.height / (PORTRAIT.width / PORTRAIT.height)
  if (Math.abs(stretch - 1) > 0.03) throw new ApiFailure('indisponivel', `Gemini: imagem ${info.width}x${info.height}`)
  return { image: data, mimeType: info.type }
}

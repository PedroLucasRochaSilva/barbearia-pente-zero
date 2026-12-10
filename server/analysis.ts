import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { findCut } from '../src/data/cuts.ts'
import { RANKING_SIZE } from '../src/domain/barberAi/recommend.ts'
import { STYLE_GUIDES, STYLE_SLUGS } from '../src/domain/barberAi/styles.ts'
import { FACE_SHAPES, type AnalysisRequest, type AnalysisResponse, type ClientPreferences, type FaceReading } from '../src/domain/barberAi/types.ts'
import { ApiFailure, reasonOf } from './errors.ts'

export const DEFAULT_MODEL = 'claude-opus-5-5'

const Result = z.object({
  problem: z
    .enum(['sem_rosto', 'rosto_encoberto', 'imagem_ruim'])
    .nullable()
    .describe('Preencha só se a foto não permitir a análise. Nesse caso, analysis é null.'),
  analysis: z
    .object({
      shape: z.enum(FACE_SHAPES),
      summary: z.string().describe('Uma ou duas frases: o que define o formato e o que isso pede do corte.'),
      faceLength: z.string(),
      forehead: z.string(),
      cheekbones: z.string(),
      jaw: z.string(),
      proportions: z.string(),
      hairline: z.string().describe('Linha frontal do cabelo. Se estiver coberta, diga que não aparece.'),
      hair: z.string().describe('Textura, densidade e comprimento aparentes.'),
      ranking: z
        .array(
          z.object({
            slug: z.enum(STYLE_SLUGS),
            score: z.number().describe('Compatibilidade estética estimada, inteiro de 0 a 100.'),
            reason: z.string(),
            length: z.string().describe('Comprimento recomendado, em cm, mm ou número do pente.'),
            fade: z.string().describe('Altura do degradê, ou que não há degradê.'),
            barberNote: z.string().describe('Orientação curta para o barbeiro.'),
          }),
        )
        .describe(`Exatamente ${RANKING_SIZE} cortes diferentes, do mais para o menos compatível.`),
    })
    .nullable(),
})

type Result = z.infer<typeof Result>

const RETRY_TEXT: Record<NonNullable<Result['problem']>, string> = {
  sem_rosto: 'A IA não encontrou um rosto nítido. Tire outra foto, de frente para a câmera.',
  rosto_encoberto: 'Algo cobre parte do rosto ou do cabelo. Tire boné, óculos escuros ou máscara e envie outra foto.',
  imagem_ruim: 'A qualidade da foto não permite uma análise confiável. Tente outra, com luz de frente e a câmera parada.',
}

const catalog = STYLE_SLUGS.map((slug) => {
  const cut = findCut(slug)!
  const guide = STYLE_GUIDES[slug]!
  return `- ${slug}: ${cut.name}. ${cut.summary} ${guide.length}. Degradê: ${guide.fade}. Cabelos indicados: ${guide.hair.join(', ')}.`
}).join('\n')

const SYSTEM = `Você é o consultor de cortes de uma barbearia brasileira. Recebe um retrato que o próprio cliente enviou para saber quais cortes combinam com ele, e devolve uma avaliação estética.

O que observar: formato predominante do rosto, comprimento, testa, maçãs, mandíbula, proporções, linha frontal do cabelo e características aparentes do cabelo. As medidas que acompanham a foto vieram de uma malha facial; use-as como apoio e, se a imagem mostrar outra coisa, confie na imagem.

Limites:
- Não identifique a pessoa nem compare com alguém conhecido.
- Não mencione nem deduza idade, etnia, gênero, saúde, peso, emoção ou atratividade. Sobre o cabelo, descreva só o que se vê, sem falar em calvície ou tratamento.
- Escolha apenas cortes da lista. A pontuação é uma estimativa estética: use a faixa inteira que fizer sentido e não dê notas iguais a todos.
- Leve em conta se o cabelo visível já permite o corte. Se precisar crescer, diga isso na orientação ao barbeiro.

Escreva em português do Brasil, falando com o cliente por "você", em frases curtas e concretas, sem elogios genéricos. Cada texto tem no máximo duas frases.

Cortes disponíveis:
${catalog}`

const percent = (value: number) => `${Math.round(value * 100)}%`

/** Só números e opções fechadas entram no texto: o navegador não consegue escrever instruções aqui. */
export function describeRequest(reading: FaceReading, preferences: ClientPreferences): string {
  const { metrics, shapes, hair } = reading
  const wishes = [
    preferences.hair && `tipo de cabelo declarado: ${preferences.hair}`,
    preferences.upkeep && `manutenção desejada: ${preferences.upkeep}`,
    preferences.top && `comprimento do topo: ${preferences.top}`,
    preferences.look && `estilo: ${preferences.look}`,
  ].filter(Boolean)
  return [
    'Medidas, relativas à largura das maçãs do rosto:',
    `comprimento ${percent(metrics.length)}, testa ${percent(metrics.forehead)}, mandíbula ${percent(metrics.jaw)}, queixo ${percent(metrics.chin)}, ângulo da mandíbula ${Math.round(metrics.jawAngle)} graus.`,
    `Formatos mais próximos pelas medidas: ${shapes.slice(0, 3).map((s) => `${s.shape} (${percent(s.weight)})`).join(', ')}.`,
    hair.visible
      ? `Cabelo segmentado: altura do topo ${percent(hair.topVolume)} da altura do rosto, volume lateral ${percent(hair.sideVolume)} da largura.`
      : 'Nenhum cabelo aparente na segmentação.',
    `Preferências do cliente: ${wishes.length > 0 ? wishes.join('; ') : 'nenhuma informada'}.`,
  ].join('\n')
}

/** O formato garante os campos; quantidade, repetição e faixa da nota são conferidas aqui. */
export function toResponse(result: Result): AnalysisResponse {
  if (result.problem) return { status: 'refazer', message: RETRY_TEXT[result.problem] }
  const { analysis } = result
  if (!analysis) throw new ApiFailure('indisponivel', 'Claude: resposta sem análise')
  const ranking = analysis.ranking
    .filter((item, i, all) => all.findIndex((other) => other.slug === item.slug) === i)
    .map((item) => ({ ...item, score: Math.round(Math.min(100, Math.max(0, item.score))) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, RANKING_SIZE)
  if (ranking.length < RANKING_SIZE) throw new ApiFailure('indisponivel', `Claude: só ${ranking.length} cortes diferentes`)
  return {
    status: 'ok',
    analysis: {
      engine: 'claude',
      shape: analysis.shape,
      summary: analysis.summary,
      observations: [
        { label: 'Comprimento do rosto', text: analysis.faceLength },
        { label: 'Testa', text: analysis.forehead },
        { label: 'Maçãs do rosto', text: analysis.cheekbones },
        { label: 'Mandíbula', text: analysis.jaw },
        { label: 'Proporções', text: analysis.proportions },
        { label: 'Linha frontal', text: analysis.hairline },
        { label: 'Cabelo aparente', text: analysis.hair },
      ],
      ranking,
    },
  }
}

export interface ClaudeOptions {
  apiKey: string
  model: string
  /** Trocado nos testes. */
  fetch?: typeof fetch
}

export async function analyzeWithClaude(
  { photo, reading, preferences }: Omit<AnalysisRequest, 'consent'>,
  signal: AbortSignal,
  { apiKey, model, fetch }: ClaudeOptions,
): Promise<AnalysisResponse> {
  // Endereço e credencial explícitos: sem isso, o SDK usaria variáveis ANTHROPIC_* que existissem na máquina.
  const client = new Anthropic({ apiKey, authToken: null, baseURL: 'https://api.anthropic.com', maxRetries: 1, fetch })
  try {
    const message = await client.beta.messages.parse(
      {
        model,
        max_tokens: 8000,
        system: SYSTEM,
        // Esforço baixo: o cliente espera na tela e a função do servidor tem 60 segundos.
        output_config: { effort: 'low', format: betaZodOutputFormat(Result) },
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: photo } },
              { type: 'text', text: describeRequest(reading, preferences) },
            ],
          },
        ],
        // Se o modelo recusar por engano, a própria API tenta o substituto que a Anthropic define.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      },
      { signal },
    )
    if (message.stop_reason === 'refusal') throw new ApiFailure('recusado', 'Claude: pedido recusado')
    if (!message.parsed_output) throw new ApiFailure('indisponivel', `Claude: sem resultado (${message.stop_reason})`)
    return toResponse(message.parsed_output)
  } catch (error) {
    if (error instanceof ApiFailure) throw error
    if (error instanceof Anthropic.APIUserAbortError || error instanceof Anthropic.APIConnectionTimeoutError) {
      throw new ApiFailure('demora', 'Claude: tempo esgotado')
    }
    if (error instanceof Anthropic.APIError) {
      throw new ApiFailure('indisponivel', `Claude: ${error.name} ${error.status ?? ''} ${error.requestID ?? ''} ${reasonOf(error.status, error.error)}`)
    }
    throw new ApiFailure('indisponivel', `Claude: ${error instanceof Error ? error.name : 'erro desconhecido'}`)
  }
}

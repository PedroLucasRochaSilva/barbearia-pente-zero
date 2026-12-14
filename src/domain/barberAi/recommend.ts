import { cuts, upkeepOf, type Cut } from '../../data/cuts.ts'
import { STYLE_GUIDES, type StyleGuide, type Volume } from './styles.ts'
import type { Analysis, ClientPreferences, FaceReading, FaceShape, Observation, Recommendation } from './types.ts'

export const RANKING_SIZE = 5

type Zone = keyof Volume
const ZONES: readonly Zone[] = ['top', 'sides', 'fringe']

interface Need {
  zone: Zone
  /** Faixa de volume em que o efeito acontece de verdade. */
  from: number
  to: number
  effect: string
}

interface ShapeGoal {
  volume: Volume
  /** Quanto cada região pesa para este formato. */
  matters: Volume
  /** O que ajuda este formato, do mais para o menos importante. */
  needs: readonly Need[]
  summary: string
}

/** O volume que equilibra cada formato: a regra de visagismo é compensar a medida que se destaca. */
export const SHAPE_GOALS: Record<FaceShape, ShapeGoal> = {
  oval: {
    volume: { top: 0.55, sides: 0.35, fringe: 0.15 },
    matters: { top: 0.5, sides: 0.5, fringe: 0.5 },
    needs: [
      { zone: 'sides', from: 0.2, to: 0.5, effect: 'acompanha o contorno sem alargar' },
      { zone: 'fringe', from: 0, to: 0.35, effect: 'deixa o equilíbrio do rosto à mostra' },
      { zone: 'top', from: 0.35, to: 0.7, effect: 'mantém a proporção' },
    ],
    summary: 'As proporções são equilibradas, então quase todo corte funciona. O cuidado é não esconder a testa com franja pesada.',
  },
  redondo: {
    volume: { top: 0.8, sides: 0.1, fringe: 0.1 },
    matters: { top: 1.1, sides: 1.1, fringe: 0.7 },
    needs: [
      { zone: 'top', from: 0.55, to: 1, effect: 'dá altura e alonga o rosto' },
      { zone: 'sides', from: 0, to: 0.3, effect: 'tira largura das bochechas' },
      { zone: 'fringe', from: 0, to: 0.2, effect: 'não encurta o rosto' },
    ],
    summary: 'Comprimento e largura são parecidos. Altura no topo e lateral baixa alongam o rosto.',
  },
  quadrado: {
    volume: { top: 0.5, sides: 0.2, fringe: 0.2 },
    matters: { top: 0.7, sides: 0.8, fringe: 0.4 },
    needs: [
      { zone: 'sides', from: 0, to: 0.36, effect: 'põe a mandíbula em destaque' },
      { zone: 'top', from: 0.35, to: 0.7, effect: 'quebra as linhas retas do rosto' },
      { zone: 'fringe', from: 0.5, to: 1, effect: 'suaviza a testa' },
    ],
    summary: 'A mandíbula é larga e marcada. Lateral baixa valoriza o contorno, e textura no topo quebra a rigidez.',
  },
  retangular: {
    volume: { top: 0.3, sides: 0.55, fringe: 0.65 },
    matters: { top: 1.1, sides: 1, fringe: 0.8 },
    needs: [
      { zone: 'fringe', from: 0.5, to: 1, effect: 'encurta a testa' },
      { zone: 'top', from: 0, to: 0.42, effect: 'não estica mais o rosto' },
      { zone: 'sides', from: 0.4, to: 1, effect: 'dá largura e compensa o comprimento' },
    ],
    summary: 'O rosto é mais comprido que largo. Menos altura no topo, alguma lateral e franja encurtam a proporção.',
  },
  triangular: {
    volume: { top: 0.7, sides: 0.6, fringe: 0.4 },
    matters: { top: 0.9, sides: 1.1, fringe: 0.5 },
    needs: [
      { zone: 'sides', from: 0.4, to: 1, effect: 'preenche a têmpora, que é mais estreita' },
      { zone: 'top', from: 0.5, to: 1, effect: 'leva o volume para cima e equilibra a mandíbula' },
      { zone: 'fringe', from: 0.5, to: 1, effect: 'dá presença à testa' },
    ],
    summary: 'A mandíbula é mais larga que a testa. Volume em cima e na altura da têmpora equilibra os dois.',
  },
  coração: {
    volume: { top: 0.45, sides: 0.5, fringe: 0.5 },
    matters: { top: 0.8, sides: 1, fringe: 0.8 },
    needs: [
      { zone: 'fringe', from: 0.3, to: 1, effect: 'disfarça a largura da testa' },
      { zone: 'sides', from: 0.35, to: 1, effect: 'suaviza a diferença entre a testa e o queixo' },
      { zone: 'top', from: 0.2, to: 0.55, effect: 'não chama atenção para o alto do rosto' },
    ],
    summary: 'A testa é mais larga que o queixo. Franja leve e lateral com algum cabelo suavizam a parte de cima.',
  },
  diamante: {
    volume: { top: 0.55, sides: 0.5, fringe: 0.6 },
    matters: { top: 0.6, sides: 1.1, fringe: 0.9 },
    needs: [
      { zone: 'fringe', from: 0.5, to: 1, effect: 'dá largura à testa' },
      { zone: 'sides', from: 0.4, to: 1, effect: 'cobre a têmpora e equilibra as maçãs' },
      { zone: 'top', from: 0.5, to: 0.8, effect: 'abre a parte de cima do rosto' },
    ],
    summary: 'As maçãs são a parte mais larga. Franja e cabelo na têmpora dão largura onde o rosto afina.',
  },
}

/** Limites da altura da testa, em fração da altura do rosto medida pela malha. */
const FOREHEAD = { covered: 0.2, high: 0.42 } as const

/** Mistura os objetivos pelos pesos: um rosto entre oval e quadrado recebe um alvo entre os dois. */
function goalFor(reading: FaceReading): Pick<ShapeGoal, 'volume' | 'matters'> {
  const blend = (pick: (goal: ShapeGoal) => Volume): Volume => {
    const zone = (z: Zone) => reading.shapes.reduce((sum, s) => sum + s.weight * pick(SHAPE_GOALS[s.shape])[z], 0)
    return { top: zone('top'), sides: zone('sides'), fringe: zone('fringe') }
  }
  const goal = { volume: blend((g) => g.volume), matters: blend((g) => g.matters) }
  const forehead = reading.hair.foreheadHeight
  if (forehead !== null && forehead > FOREHEAD.high) {
    goal.volume.fringe = Math.min(1, goal.volume.fringe + 0.25)
  }
  return goal
}

const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

function scoreCut(cut: Cut, guide: StyleGuide, reading: FaceReading, preferences: ClientPreferences) {
  const goal = goalFor(reading)
  const weights = ZONES.reduce((sum, z) => sum + goal.matters[z], 0)
  const gap = ZONES.reduce((sum, z) => sum + goal.matters[z] * Math.abs(goal.volume[z] - guide.volume[z]), 0) / weights
  const parts = [{ value: Math.max(0, 1 - gap * 1.5), weight: 0.6 }]

  const wishes = [
    preferences.upkeep && Number(preferences.upkeep === upkeepOf(cut)),
    preferences.top && Number(preferences.top === cut.top),
    preferences.look && Number(preferences.look === cut.look),
  ].filter((v) => v !== null)
  if (wishes.length > 0) parts.push({ value: 0.3 + 0.7 * average(wishes), weight: 0.1 * wishes.length })

  const total = parts.reduce((sum, p) => sum + p.weight, 0)
  return Math.round((100 * parts.reduce((sum, p) => sum + p.value * p.weight, 0)) / total)
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function reasonFor(cut: Cut, guide: StyleGuide, reading: FaceReading, preferences: ClientPreferences): string {
  const { shape } = reading.shapes[0]!
  // Só entra o que o formato pede e o corte entrega.
  const helps = SHAPE_GOALS[shape].needs
    .filter((n) => guide.volume[n.zone] >= n.from && guide.volume[n.zone] <= n.to)
    .slice(0, 2)
    .map((n) => `${guide.says[n.zone]} ${n.effect}`)
  const sentences = [
    helps.length > 0
      ? capitalize(`${helps.join(', e ')}.`)
      : 'Aqui pesa mais o gosto do que a proporção do rosto.',
  ]
  const met = [
    preferences.top === cut.top && `topo ${cut.top}`,
    preferences.look === cut.look && `estilo ${cut.look}`,
    preferences.upkeep === upkeepOf(cut) && `manutenção ${upkeepOf(cut)}`,
  ].filter((v) => v !== false)
  if (met.length > 0) sentences.push(`Atende às suas respostas: ${met.join(', ')}.`)
  return sentences.join(' ')
}

/**
 * O corte serve para o cabelo do cliente. Sem a resposta, ficam de fora só os cortes que exigem cacho fechado ou crespo,
 * porque a foto não mostra a textura e um waves para cabelo liso seria um conselho errado.
 */
export const suitsHair = (guide: StyleGuide, hair: ClientPreferences['hair']) =>
  hair ? guide.hair.includes(hair) : guide.hair.includes('liso') || guide.hair.includes('ondulado')

/** O topo aparente é baixo demais para o corte sair agora. É um aviso: volume na foto não é comprimento exato. */
const needsGrowth = (cut: Cut, reading: FaceReading) =>
  cut.top === 'longo' && (!reading.hair.visible || (reading.hair.foreheadHeight !== null && reading.hair.topVolume < 0.22))

export function rankCuts(reading: FaceReading, preferences: ClientPreferences): Recommendation[] {
  return cuts
    .flatMap((cut) => {
      const guide = STYLE_GUIDES[cut.slug]
      if (!guide || !suitsHair(guide, preferences.hair)) return []
      const grow = needsGrowth(cut, reading)
      // Corte que chama atenção não deve liderar a lista de quem não disse que quer um.
      const bold = cut.look === 'marcante' && preferences.look === null
      return {
        slug: cut.slug,
        score: Math.max(0, scoreCut(cut, guide, reading, preferences) - (grow ? 8 : 0) - (bold ? 5 : 0)),
        reason: reasonFor(cut, guide, reading, preferences),
        length: guide.length,
        fade: guide.fade,
        barberNote: grow ? `${cut.ask} Na foto o topo parece curto: confirme se já dá para fazer ou se precisa crescer.` : cut.ask,
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, RANKING_SIZE)
}

const decimal = (value: number) => value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const percent = (value: number) => `${Math.round(value * 100)}%`

export function describeHair({ hair }: FaceReading): Observation[] {
  if (!hair.visible) {
    return [{ label: 'Cabelo', text: 'Não aparece na foto. Pode ser corte rente, boné ou enquadramento.' }]
  }
  const { foreheadHeight } = hair
  return [
    {
      label: 'Linha frontal',
      text:
        foreheadHeight === null
          ? 'Não visível na foto'
          : foreheadHeight < FOREHEAD.covered
            ? 'Coberta pela franja'
            : foreheadHeight > FOREHEAD.high
              ? 'Alta, com a testa à mostra'
              : 'Visível, em altura média',
    },
    {
      label: 'Cabelo aparente',
      text: [
        hair.topVolume < 0.22 ? 'Topo baixo' : hair.topVolume < 0.42 ? 'Topo com volume médio' : 'Topo alto',
        hair.belowChin ? 'comprimento abaixo do queixo' : hair.sideVolume < 0.06 ? 'lateral rente' : 'lateral com volume',
      ].join(', '),
    },
  ]
}

/** Medidas em linguagem comum. A largura das maçãs é a régua: vale 100%. */
export function describeFace({ metrics }: FaceReading): Observation[] {
  return [
    { label: 'Comprimento do rosto', text: `${decimal(metrics.length)} vez a largura das maçãs` },
    { label: 'Largura da testa', text: `${percent(metrics.forehead)} da largura das maçãs` },
    { label: 'Maçãs do rosto', text: 'Referência das medidas (100%)' },
    {
      label: 'Mandíbula',
      text: `${percent(metrics.jaw)} da largura das maçãs, ${metrics.jawAngle < 149 ? 'com canto marcado' : metrics.jawAngle > 154 ? 'com contorno suave' : 'com contorno médio'}`,
    },
  ]
}

/** Resultado completo sem servidor: medidas do aparelho mais as regras acima. */
export function analyzeLocally(reading: FaceReading, preferences: ClientPreferences): Analysis {
  const shape = reading.shapes[0]!.shape
  return {
    engine: 'regras',
    shape,
    summary: SHAPE_GOALS[shape].summary,
    observations: [
      ...describeFace(reading),
      ...describeHair(reading),
      // A medição no aparelho separa cabelo de fundo, mas não reconhece textura.
      { label: 'Tipo de cabelo', text: preferences.hair
          ? `${capitalize(preferences.hair)}, informado por você`
          : 'Não informado. Responda para ver também cortes de cabelo crespo, como waves e twist.',
      },
    ],
    ranking: rankCuts(reading, preferences),
  }
}

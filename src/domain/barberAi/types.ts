// Contrato entre o navegador e o servidor. Caminhos relativos: o servidor também lê este arquivo.
import type { Look, TopLength, Upkeep } from '../../data/cuts.ts'

export const FACE_SHAPES = ['oval', 'redondo', 'quadrado', 'retangular', 'triangular', 'coração', 'diamante'] as const
export type FaceShape = (typeof FACE_SHAPES)[number]

/** Tamanho do retrato analisado, em pixels: 4:5, como todas as fotos do site. */
export const PORTRAIT = { width: 864, height: 1080 } as const

export const HAIR_TYPES = ['liso', 'ondulado', 'cacheado', 'crespo'] as const
export type HairType = (typeof HAIR_TYPES)[number]

export interface ClientPreferences {
  hair: HairType | null
  upkeep: Upkeep | null
  top: TopLength | null
  look: Look | null
}

export const NO_PREFERENCES: ClientPreferences = { hair: null, upkeep: null, top: null, look: null }

/** Larguras e comprimento divididos pela largura das maçãs do rosto: não dependem da distância da câmera. */
export interface FaceMetrics {
  length: number
  forehead: number
  jaw: number
  chin: number
  /** Ângulo da mandíbula, em graus. Menor = canto mais marcado. */
  jawAngle: number
}

export interface HairReading {
  /** `false` quando não há cabelo aparente: raspado, calvo, boné ou fora do quadro. */
  visible: boolean
  /** Da sobrancelha à linha do cabelo, em fração da altura do rosto. `null` se a linha não aparece. */
  foreheadHeight: number | null
  /** Altura do cabelo acima da linha da testa, em fração da altura do rosto. */
  topVolume: number
  /** Cabelo ao lado do rosto, em fração da largura das maçãs. */
  sideVolume: number
  belowChin: boolean
}

export interface ShapeScore {
  shape: FaceShape
  /** Peso relativo, de 0 a 1. A soma dos sete dá 1. */
  weight: number
}

/** O que foi medido na foto, no aparelho do cliente. */
export interface FaceReading {
  metrics: FaceMetrics
  /** Do mais para o menos parecido. */
  shapes: ShapeScore[]
  hair: HairReading
}

export interface Recommendation {
  slug: string
  /** Estimativa estética, de 0 a 100. */
  score: number
  reason: string
  length: string
  fade: string
  barberNote: string
}

export interface Observation {
  label: string
  text: string
}

export interface Analysis {
  /** Quem escreveu o resultado: as regras do site, com as medidas do aparelho, ou o modelo de visão. */
  engine: 'regras' | 'claude'
  shape: FaceShape
  summary: string
  observations: Observation[]
  ranking: Recommendation[]
}

export interface ServerStatus {
  analysis: boolean
  simulation: boolean
}

export interface AnalysisRequest {
  consent: true
  /** JPEG em base64, sem o prefixo data:. */
  photo: string
  reading: FaceReading
  preferences: ClientPreferences
}

export type AnalysisResponse = { status: 'ok'; analysis: Analysis } | { status: 'refazer'; message: string }

export interface SimulationRequest {
  consent: true
  photo: string
  /** PNG em base64, do tamanho da foto: branco onde o cabelo pode mudar. */
  mask: string
  slug: string
}

export interface SimulationResponse {
  image: string
  mimeType: string
}

export type ServerError =
  | 'nao-configurado'
  | 'pedido-invalido'
  | 'origem'
  | 'limite'
  | 'recusado'
  | 'demora'
  | 'indisponivel'

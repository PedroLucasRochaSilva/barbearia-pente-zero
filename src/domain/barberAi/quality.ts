import type { Pose } from './geometry.ts'

export interface Gray {
  width: number
  height: number
  data: Uint8ClampedArray | Uint8Array
}

export function toGray(rgba: ArrayLike<number>, width: number, height: number): Gray {
  const data = new Uint8ClampedArray(width * height)
  for (let i = 0; i < data.length; i++) {
    data[i] = 0.299 * rgba[i * 4]! + 0.587 * rgba[i * 4 + 1]! + 0.114 * rgba[i * 4 + 2]!
  }
  return { width, height, data }
}

export function lightOf({ data }: Gray) {
  let sum = 0
  let burnt = 0
  for (const v of data) {
    sum += v
    if (v >= 250) burnt++
  }
  const mean = sum / data.length
  let squares = 0
  for (const v of data) squares += (v - mean) ** 2
  return { mean, contrast: Math.sqrt(squares / data.length), burnt: burnt / data.length }
}

/** Variância do laplaciano, dividida pelo contraste para não confundir foto escura com foto desfocada. */
export function sharpnessOf(gray: Gray): number {
  const { width, height, data } = gray
  let sum = 0
  let squares = 0
  let count = 0
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const value = data[i - 1]! + data[i + 1]! + data[i - width]! + data[i + width]! - 4 * data[i]!
      sum += value
      squares += value * value
      count++
    }
  }
  const variance = squares / count - (sum / count) ** 2
  const { contrast } = lightOf(gray)
  return variance / Math.max(contrast * contrast, 1)
}

export type QualityIssue =
  | 'ilegivel'
  | 'sem-rosto'
  | 'varios-rostos'
  | 'rosto-pequeno'
  | 'rosto-cortado'
  | 'de-lado'
  | 'cabeca-inclinada'
  | 'escura'
  | 'estourada'
  | 'desfocada'

export const ISSUE_TEXT: Record<QualityIssue, { title: string; fix: string }> = {
  ilegivel: { title: 'Este arquivo não abriu', fix: 'Envie uma imagem em JPG, PNG ou WebP.' },
  'sem-rosto': { title: 'Não encontramos um rosto na foto', fix: 'Olhe para a câmera, sem óculos escuros nem boné.' },
  'varios-rostos': { title: 'Há mais de uma pessoa na foto', fix: 'Deixe só você no quadro.' },
  'rosto-pequeno': { title: 'O rosto está muito longe', fix: 'Aproxime até o rosto ocupar boa parte do quadro.' },
  'rosto-cortado': { title: 'O rosto saiu do quadro', fix: 'Deixe a cabeça inteira aparecer, com uma folga em cima.' },
  'de-lado': { title: 'O rosto está virado', fix: 'Fique de frente para a câmera, com o celular na altura dos olhos.' },
  'cabeca-inclinada': { title: 'A cabeça está inclinada', fix: 'Mantenha a cabeça reta e o celular na vertical.' },
  escura: { title: 'A foto está escura', fix: 'Fique de frente para uma janela ou luz.' },
  estourada: { title: 'Há luz demais no rosto', fix: 'Afaste-se da luz direta ou desligue o flash.' },
  desfocada: { title: 'A foto está desfocada', fix: 'Limpe a lente, firme o celular e espere a câmera focar.' },
}

export interface QualityInput {
  pose: Pose
  /** Altura do rosto na foto original, em pixels. */
  facePixels: number
  faceInsideFrame: boolean
  otherFaces: number
  light: { mean: number; burnt: number }
  sharpness: number
}

export const LIMITS = {
  yaw: 20,
  pitch: 20,
  roll: 20,
  facePixels: 160,
  dark: 45,
  burnt: 0.3,
  /** Desfocando cinco retratos aos poucos: até aqui as medidas mudam cerca de meio `spread`; abaixo, o formato troca. */
  sharpness: 0.015,
} as const

/** Problemas que tornam as medidas pouco confiáveis. Lista vazia = foto aprovada. */
export function findIssues(q: QualityInput): QualityIssue[] {
  const issues: QualityIssue[] = []
  if (q.otherFaces > 0) issues.push('varios-rostos')
  if (!q.faceInsideFrame) issues.push('rosto-cortado')
  if (q.facePixels < LIMITS.facePixels) issues.push('rosto-pequeno')
  if (Math.abs(q.pose.yaw) > LIMITS.yaw || Math.abs(q.pose.pitch) > LIMITS.pitch) issues.push('de-lado')
  if (Math.abs(q.pose.roll) > LIMITS.roll) issues.push('cabeca-inclinada')
  if (q.light.mean < LIMITS.dark) issues.push('escura')
  if (q.light.burnt > LIMITS.burnt) issues.push('estourada')
  if (q.sharpness < LIMITS.sharpness) issues.push('desfocada')
  return issues
}

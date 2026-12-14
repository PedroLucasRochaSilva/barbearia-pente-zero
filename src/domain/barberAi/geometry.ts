import { FACE_SHAPES, type FaceMetrics, type FaceShape, type ShapeScore } from './types.ts'

export interface Point {
  x: number
  y: number
}

/** Índices da malha de 478 pontos do MediaPipe Face Landmarker. */
export const MESH = {
  top: 10,
  chin: 152,
  brow: 9,
  cheek: [234, 454],
  forehead: [54, 284],
  jawUpper: [58, 288],
  jawLower: [172, 397],
  ear: [132, 361],
  chinSides: [149, 378],
} as const

/** Contorno do rosto, na ordem em que se desenha. */
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
] as const

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

const angleAt = (corner: Point, a: Point, b: Point) => {
  const turn = Math.atan2(a.y - corner.y, a.x - corner.x) - Math.atan2(b.y - corner.y, b.x - corner.x)
  const degrees = Math.abs((turn * 180) / Math.PI) % 360
  return degrees > 180 ? 360 - degrees : degrees
}

export interface Point3 extends Point {
  /** Profundidade na mesma escala de x. Menor = mais perto da câmera. */
  z: number
}

/** Desfaz a rotação da cabeça: um giro leve já estreita o rosto na foto e falsearia as larguras. */
export function levelFace(points: readonly Point3[], matrix: ArrayLike<number>): Point[] {
  const r = (row: number, column: number) => matrix[column * 4 + row]!
  return points.map((p) => {
    // A matriz usa y para cima e z para a câmera; a imagem usa o contrário.
    const [x, y, z] = [p.x, -p.y, -p.z]
    return { x: r(0, 0) * x + r(1, 0) * y + r(2, 0) * z, y: -(r(0, 1) * x + r(1, 1) * y + r(2, 1) * z) }
  })
}

export type PhotoSource = 'camera' | 'arquivo'

/** Altura do rosto canônico do MediaPipe, entre os pontos `top` e `chin`. */
const FACE_CM = 17.7
/** Câmera frontal comum: equivalente a 26 mm num quadro de 36 mm. */
const FOCAL = 26 / 36
/** Entre uma selfie (50 cm) e um retrato (150 cm ou mais). */
const FILE_DISTANCE_CM = 90

/**
 * Distância provável entre o rosto e a câmera. Só dá para estimar na foto tirada pelo site: um arquivo
 * pode ter vindo de qualquer lente ou já estar recortado, e um palpite errado distorce mais do que corrige.
 */
export function cameraDistance(source: PhotoSource, facePixels: number, longSide: number): number {
  if (source === 'arquivo') return FILE_DISTANCE_CM
  return Math.min(Math.max((FACE_CM * FOCAL * longSide) / facePixels, 35), 150)
}

/**
 * De perto, a testa e o queixo crescem em relação às laterais do rosto: a 50 cm ele parece uns 10% mais comprido.
 * `near / distância` é quanto cada medida do rosto canônico aumenta, numa projeção simulada de 30 a 150 cm.
 */
const PERSPECTIVE = {
  length: { base: 1.152, near: 7.4 },
  forehead: { base: 0.819, near: 2.8 },
  jaw: { base: 0.826, near: 0.85 },
  chin: { base: 0.419, near: 2 },
  jawAngle: { base: 152, near: 235 },
} as const

/** `points` em pixels e já nivelados por `levelFace`. */
export function measureFace(points: readonly Point[], distanceCm: number): FaceMetrics {
  const at = (i: number) => points[i]!
  const width = ([a, b]: readonly [number, number]) => distance(at(a), at(b))
  const cheek = width(MESH.cheek)
  const corner = (side: 0 | 1) => angleAt(at(MESH.jawLower[side]), at(MESH.ear[side]), at(MESH.chinSides[side]))
  const flatten = (feature: Feature, value: number) => {
    const { base, near } = PERSPECTIVE[feature]
    return (value * base) / (base + near / distanceCm)
  }
  return {
    length: flatten('length', distance(at(MESH.top), at(MESH.chin)) / cheek),
    forehead: flatten('forehead', width(MESH.forehead) / cheek),
    jaw: flatten('jaw', (width(MESH.jawUpper) + width(MESH.jawLower)) / 2 / cheek),
    chin: flatten('chin', width(MESH.chinSides) / cheek),
    jawAngle: flatten('jawAngle', (corner(0) + corner(1)) / 2),
  }
}

/**
 * Mediana de cada medida entre vários quadros do mesmo rosto. A malha treme alguns pixels de um quadro
 * para o outro; a mediana tira esse ruído e ignora um quadro ruim sem precisar descobrir qual foi.
 */
export function medianMetrics(list: readonly FaceMetrics[]): FaceMetrics {
  if (list.length === 0) throw new Error('Nenhuma medida para combinar')
  const median = (feature: Feature) => {
    const sorted = list.map((m) => m[feature]).sort((a, b) => a - b)
    const middle = sorted.length / 2
    return Number.isInteger(middle) ? (sorted[middle - 1]! + sorted[middle]!) / 2 : sorted[Math.floor(middle)]!
  }
  return {
    length: median('length'),
    forehead: median('forehead'),
    jaw: median('jaw'),
    chin: median('chin'),
    jawAngle: median('jawAngle'),
  }
}

export interface Pose {
  yaw: number
  pitch: number
  roll: number
}

/** Rotação da cabeça, em graus, a partir da matriz 4x4 (por colunas) do Face Landmarker. */
export function poseFrom(matrix: ArrayLike<number>): Pose {
  const r = (row: number, column: number) => matrix[column * 4 + row]!
  const degrees = (radians: number) => (radians * 180) / Math.PI
  return {
    yaw: degrees(Math.atan2(-r(2, 0), Math.hypot(r(2, 1), r(2, 2)))),
    pitch: degrees(Math.atan2(r(2, 1), r(2, 2))),
    roll: degrees(Math.atan2(r(1, 0), r(0, 0))),
  }
}

type Feature = keyof FaceMetrics
const FEATURES: readonly Feature[] = ['length', 'forehead', 'jaw', 'chin', 'jawAngle']

/**
 * Média e variação medidas com este mesmo código em 13 retratos do catálogo, já sem rotação e sem perspectiva.
 * Se `levelFace`, `measureFace` ou `cameraDistance` mudarem, meça de novo: a régua só vale para o código que a gerou.
 * É uma régua estética, não uma estatística da população.
 */
export const REFERENCE: Record<Feature, { mean: number; spread: number }> = {
  length: { mean: 1.075, spread: 0.053 },
  forehead: { mean: 0.836, spread: 0.017 },
  jaw: { mean: 0.844, spread: 0.022 },
  chin: { mean: 0.436, spread: 0.023 },
  jawAngle: { mean: 150.6, spread: 3.4 },
}

/**
 * Como cada formato se afasta do rosto de referência, em passos de `spread`.
 * São as definições usadas em barbearia: comprimento contra largura e qual faixa é a mais larga.
 */
const PROTOTYPES: Record<FaceShape, Record<Feature, number>> = {
  oval: { length: 0.5, forehead: 0.2, jaw: -0.3, chin: -0.2, jawAngle: 0.3 },
  redondo: { length: -1.4, forehead: 0, jaw: 0, chin: 0.2, jawAngle: 0.9 },
  quadrado: { length: -0.9, forehead: 0, jaw: 1.3, chin: 0.9, jawAngle: -1.4 },
  retangular: { length: 1.7, forehead: 0.3, jaw: 0.7, chin: 0.5, jawAngle: -0.4 },
  triangular: { length: 0, forehead: -1.6, jaw: 1.2, chin: 0.7, jawAngle: 0 },
  coração: { length: 0.1, forehead: 1.3, jaw: -1.2, chin: -1.1, jawAngle: 0.4 },
  diamante: { length: 0.5, forehead: -1.3, jaw: -1.2, chin: -0.9, jawAngle: 0.2 },
}

const IMPORTANCE: Record<Feature, number> = { length: 1.2, forehead: 1, jaw: 1, chin: 0.6, jawAngle: 0.6 }

/** Compara as medidas com os sete formatos. Rostos reais misturam formatos, por isso o resultado são pesos. */
export function classifyShape(metrics: FaceMetrics): ShapeScore[] {
  const closeness = FACE_SHAPES.map((shape) => {
    const squared = FEATURES.reduce((sum, f) => {
      const steps = (metrics[f] - REFERENCE[f].mean) / REFERENCE[f].spread
      // Uma medida muito fora da curva não pode decidir sozinha.
      const gap = Math.max(-2.5, Math.min(2.5, steps)) - PROTOTYPES[shape][f]
      return sum + IMPORTANCE[f] * gap * gap
    }, 0)
    return { shape, weight: Math.exp(-squared / 2) }
  })
  const total = closeness.reduce((sum, s) => sum + s.weight, 0)
  return closeness.map((s) => ({ shape: s.shape, weight: s.weight / total })).sort((a, b) => b.weight - a.weight)
}

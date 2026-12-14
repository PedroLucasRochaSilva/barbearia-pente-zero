import { describe, expect, it } from 'vitest'
import { cuts, findCut } from '@/data/cuts'
import { cameraDistance, classifyShape, levelFace, measureFace, medianMetrics, MESH, poseFrom, REFERENCE, type Point, type Point3 } from '@/domain/barberAi/geometry'
import { readHair } from '@/domain/barberAi/hair'
import { findIssues, lightOf, sharpnessOf, type QualityInput } from '@/domain/barberAi/quality'
import { analyzeLocally, rankCuts } from '@/domain/barberAi/recommend'
import { STYLE_GUIDES } from '@/domain/barberAi/styles'
import { FACE_SHAPES, HAIR_TYPES, NO_PREFERENCES, type FaceMetrics, type FaceReading, type FaceShape, type HairReading } from '@/domain/barberAi/types'

/** Rosto em pé de 200 px de largura, com as proporções pedidas. Pontos fora da medição ficam no centro. */
function faceOf({ length = 1.15, forehead = 0.85, jaw = 0.85, chin = 0.45 } = {}): Point[] {
  const center = { x: 300, y: 400 }
  const points = Array.from({ length: 478 }, () => ({ ...center }))
  const w = 200
  const h = w * length
  const pair = ([a, b]: readonly [number, number], width: number, y: number) => {
    points[a] = { x: center.x - (w * width) / 2, y }
    points[b] = { x: center.x + (w * width) / 2, y }
  }
  points[MESH.top] = { x: center.x, y: center.y - h / 2 }
  points[MESH.chin] = { x: center.x, y: center.y + h / 2 }
  points[MESH.brow] = { x: center.x, y: center.y - h * 0.31 }
  pair(MESH.cheek, 1, center.y)
  pair(MESH.forehead, forehead, center.y - h * 0.4)
  pair(MESH.ear, 0.95, center.y + h * 0.16)
  pair(MESH.jawUpper, jaw + 0.05, center.y + h * 0.27)
  pair(MESH.jawLower, jaw - 0.05, center.y + h * 0.35)
  pair(MESH.chinSides, chin, center.y + h * 0.47)
  return points
}

const reference = Object.fromEntries(Object.entries(REFERENCE).map(([k, v]) => [k, v.mean])) as unknown as FaceMetrics
const metricsWith = (steps: Partial<FaceMetrics>): FaceMetrics =>
  Object.fromEntries(
    Object.entries(reference).map(([k, mean]) => [k, mean + (steps[k as keyof FaceMetrics] ?? 0) * REFERENCE[k as keyof FaceMetrics].spread]),
  ) as unknown as FaceMetrics

const hair: HairReading = { visible: true, foreheadHeight: 0.32, topVolume: 0.35, sideVolume: 0.05, belowChin: false }
const readingOf = (shape: FaceShape, over: Partial<HairReading> = {}): FaceReading => ({
  metrics: reference,
  shapes: [{ shape, weight: 1 }, ...FACE_SHAPES.filter((s) => s !== shape).map((s) => ({ shape: s, weight: 0 }))],
  hair: { ...hair, ...over },
})

describe('medidas do rosto', () => {
  it('não mudam com o tamanho da foto nem com a cabeça inclinada', () => {
    const face = faceOf()
    const plain = measureFace(face, 90)
    const turn = 0.3
    const moved = face.map((p) => ({
      x: 2.5 * (p.x * Math.cos(turn) - p.y * Math.sin(turn)) + 40,
      y: 2.5 * (p.x * Math.sin(turn) + p.y * Math.cos(turn)) - 10,
    }))
    const other = measureFace(moved, 90)
    for (const key of Object.keys(plain) as (keyof FaceMetrics)[]) expect(other[key]).toBeCloseTo(plain[key], 6)
  })

  it('desfaz o giro da cabeça', () => {
    const yaw = 0.35
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
    // Giro em torno do eixo vertical, por colunas, no sistema do MediaPipe (y para cima, z para a câmera).
    const matrix = [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
    const flat: Point3[] = faceOf().map((p, i) => ({ ...p, z: i % 7 }))
    const turned: Point3[] = flat.map((p) => ({ x: c * p.x + s * -p.z, y: p.y, z: -(-s * p.x + c * -p.z) }))
    expect(poseFrom(matrix).yaw).toBeCloseTo((yaw * 180) / Math.PI, 5)
    expect(measureFace(turned, 90).length).toBeGreaterThan(measureFace(flat, 90).length * 1.03)
    expect(measureFace(levelFace(turned, matrix), 90).length).toBeCloseTo(measureFace(flat, 90).length, 6)
  })

  it('desconta mais comprimento quando a câmera está perto', () => {
    expect(measureFace(faceOf(), 45).length).toBeLessThan(measureFace(faceOf(), 120).length)
    expect(cameraDistance('arquivo', 900, 1000)).toBe(cameraDistance('arquivo', 200, 1000))
    expect(cameraDistance('camera', 250, 1000)).toBeGreaterThan(cameraDistance('camera', 350, 1000))
    expect(cameraDistance('camera', 5000, 1000)).toBe(35)
  })
})

describe('formato do rosto', () => {
  const cases: [FaceShape, Partial<FaceMetrics>][] = [
    ['oval', { length: 0.5 }],
    ['redondo', { length: -1.6, jawAngle: 1 }],
    ['quadrado', { length: -0.8, jaw: 1.5, chin: 0.8, jawAngle: -1.5 }],
    ['retangular', { length: 2, jaw: 0.6 }],
    ['triangular', { forehead: -1.8, jaw: 1.4, chin: 0.6 }],
    ['coração', { forehead: 1.5, jaw: -1.4, chin: -1 }],
    ['diamante', { length: 0.4, forehead: -1.6, jaw: -1.4, chin: -0.8 }],
  ]
  it.each(cases)('reconhece %s', (shape, steps) => {
    const shapes = classifyShape(metricsWith(steps))
    expect(shapes[0]!.shape).toBe(shape)
    expect(shapes).toHaveLength(7)
    expect(shapes.reduce((sum, s) => sum + s.weight, 0)).toBeCloseTo(1, 6)
  })
})

describe('leitura do cabelo', () => {
  const face = faceOf()
  const maskOf = (inside: (x: number, y: number) => boolean) => {
    const data = new Uint8Array(600 * 800)
    for (let y = 0; y < 800; y++) for (let x = 0; x < 600; x++) if (inside(x, y)) data[y * 600 + x] = 1
    return { width: 600, height: 800, data }
  }
  const faceHeight = 230
  const brow = face[MESH.brow]!.y

  it('mede a testa e o volume do topo', () => {
    const line = brow - faceHeight * 0.35
    const reading = readHair(face, maskOf((x, y) => y < line && y > line - faceHeight * 0.3 && Math.abs(x - 300) < 100))
    expect(reading.visible).toBe(true)
    expect(reading.foreheadHeight).toBeCloseTo(0.35, 1)
    expect(reading.topVolume).toBeCloseTo(0.3, 1)
    expect(reading.belowChin).toBe(false)
  })
  it('admite quando não há cabelo na foto', () => {
    const reading = readHair(face, maskOf(() => false))
    expect(reading).toMatchObject({ visible: false, foreheadHeight: null, topVolume: 0 })
    expect(analyzeLocally({ ...readingOf('oval'), hair: reading }, NO_PREFERENCES).observations.find((o) => o.label === 'Cabelo')!.text).toMatch(/Não aparece/)
  })
  it('percebe cabelo comprido', () => {
    const long = maskOf((x, y) => (Math.abs(x - 300) > 100 && Math.abs(x - 300) < 180 && y > 250 && y < 620) || (y < 280 && y > 200))
    expect(readHair(face, long).belowChin).toBe(true)
  })
})

describe('qualidade da foto', () => {
  const good: QualityInput = {
    pose: { yaw: 3, pitch: -4, roll: 2 },
    facePixels: 500,
    faceInsideFrame: true,
    otherFaces: 0,
    light: { mean: 110, burnt: 0 },
    sharpness: 0.1,
  }
  it('aprova uma selfie comum', () => expect(findIssues(good)).toEqual([]))
  it.each([
    ['varios-rostos', { otherFaces: 1 }],
    ['rosto-cortado', { faceInsideFrame: false }],
    ['rosto-pequeno', { facePixels: 90 }],
    ['de-lado', { pose: { yaw: -35, pitch: 0, roll: 0 } }],
    ['cabeca-inclinada', { pose: { yaw: 0, pitch: 0, roll: 30 } }],
    ['escura', { light: { mean: 20, burnt: 0 } }],
    ['estourada', { light: { mean: 230, burnt: 0.6 } }],
    ['desfocada', { sharpness: 0.004 }],
  ] as [string, Partial<QualityInput>][])('recusa foto: %s', (issue, change) => {
    expect(findIssues({ ...good, ...change })).toEqual([issue])
  })
  it('a nitidez cai com o desfoque e não com a pouca luz', () => {
    const size = 64
    const build = (value: (x: number) => number) => ({
      width: size,
      height: size,
      data: Uint8Array.from({ length: size * size }, (_, i) => value(i % size)),
    })
    const sharp = build((x) => (x % 8 < 4 ? 200 : 60))
    const dim = build((x) => (x % 8 < 4 ? 100 : 30))
    const soft = build((x) => 130 + 70 * Math.sin((x / 32) * Math.PI))
    expect(sharpnessOf(dim)).toBeCloseTo(sharpnessOf(sharp), 1)
    expect(sharpnessOf(soft)).toBeLessThan(sharpnessOf(sharp) / 10)
    expect(lightOf(dim).mean).toBe(65)
  })
})

describe('recomendação', () => {
  it('cobre os 21 cortes pedidos, todos com página no catálogo', () => {
    expect(Object.keys(STYLE_GUIDES)).toHaveLength(21)
    for (const slug of Object.keys(STYLE_GUIDES)) expect(findCut(slug), slug).toBeDefined()
    expect(new Set(cuts.map((c) => c.slug)).size).toBe(cuts.length)
  })

  it.each(FACE_SHAPES)('devolve cinco cortes diferentes, em ordem, para rosto %s', (shape) => {
    const ranking = rankCuts(readingOf(shape), NO_PREFERENCES)
    expect(new Set(ranking.map((r) => r.slug)).size).toBe(5)
    expect(ranking.map((r) => r.score)).toEqual(ranking.map((r) => r.score).sort((a, b) => b - a))
    for (const r of ranking) {
      expect(r.score).toBeGreaterThanOrEqual(50)
      expect(r.score).toBeLessThanOrEqual(100)
      for (const text of [r.reason, r.length, r.fade, r.barberNote]) expect(text.length).toBeGreaterThan(5)
    }
  })

  it('muda com o formato do rosto', () => {
    const slugs = (shape: FaceShape) => rankCuts(readingOf(shape), NO_PREFERENCES).map((r) => r.slug)
    expect(slugs('redondo')).toContain('undercut')
    expect(slugs('redondo')).not.toContain('caesar-cut')
    expect(slugs('retangular')).toContain('caesar-cut')
    expect(slugs('retangular')).not.toContain('undercut')
    expect(slugs('quadrado')).toContain('crew-cut')
  })

  it.each(HAIR_TYPES)('só indica cortes que servem para cabelo %s', (hair) => {
    for (const shape of FACE_SHAPES) {
      for (const r of rankCuts(readingOf(shape), { ...NO_PREFERENCES, hair })) expect(STYLE_GUIDES[r.slug]!.hair, r.slug).toContain(hair)
    }
  })

  it('sem o tipo de cabelo, não indica corte que só serve para crespo ou cacheado', () => {
    for (const shape of FACE_SHAPES) {
      for (const r of rankCuts(readingOf(shape), NO_PREFERENCES)) {
        expect(STYLE_GUIDES[r.slug]!.hair.some((h) => h === 'liso' || h === 'ondulado'), r.slug).toBe(true)
      }
    }
  })

  it('cabelo crespo recebe cortes feitos para crespo', () => {
    const slugs = FACE_SHAPES.flatMap((shape) => rankCuts(readingOf(shape), { ...NO_PREFERENCES, hair: 'crespo' }).map((r) => r.slug))
    expect(slugs.some((s) => ['waves', 'twist', 'flat-top', 'black-power'].includes(s))).toBe(true)
  })

  it('muda com as preferências', () => {
    const wanted = rankCuts(readingOf('oval'), { hair: null, upkeep: null, top: 'curto', look: 'clássico' })
    const first = findCut(wanted[0]!.slug)!
    expect([first.top, first.look]).toEqual(['curto', 'clássico'])
  })

  it('só põe um corte marcante no alto quando o cliente pede', () => {
    const firstLook = (look: 'marcante' | null) => findCut(rankCuts(readingOf('quadrado'), { ...NO_PREFERENCES, look })[0]!.slug)!.look
    expect(firstLook('marcante')).toBe('marcante')
    expect(firstLook(null)).not.toBe('marcante')
  })

  it('dá mais valor à franja quando a testa é alta', () => {
    const score = (foreheadHeight: number) =>
      rankCuts(readingOf('retangular', { foreheadHeight }), NO_PREFERENCES).find((r) => r.slug === 'french-crop')!.score
    expect(score(0.5)).toBeGreaterThan(score(0.3))
  })

  it('avisa quando o topo parece curto para o corte', () => {
    const notes = rankCuts(readingOf('redondo', { topVolume: 0.1 }), { hair: 'liso', upkeep: null, top: 'longo', look: null })
    const long = notes.filter((r) => findCut(r.slug)!.top === 'longo')
    expect(long.length).toBeGreaterThan(0)
    for (const r of long) expect(r.barberNote).toMatch(/parece curto/)
  })
})

describe('vários quadros', () => {
  it('a mediana ignora um quadro fora da curva', () => {
    const base: FaceMetrics = { length: 1.07, forehead: 0.83, jaw: 0.84, chin: 0.43, jawAngle: 150 }
    const frames = [base, { ...base, length: 1.08 }, { ...base, length: 1.06 }, { ...base, length: 1.5, jawAngle: 170 }, base]
    expect(medianMetrics(frames)).toEqual(base)
  })
})

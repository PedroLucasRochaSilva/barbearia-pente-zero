import { distance, MESH, type Point } from './geometry.ts'
import type { HairReading } from './types.ts'

export interface Mask {
  width: number
  height: number
  /** Um valor por pixel: diferente de zero onde há cabelo. */
  data: ArrayLike<number>
}

/** Lê o cabelo a partir da segmentação. `points` e `mask` usam a mesma escala de pixels. */
export function readHair(points: readonly Point[], mask: Mask): HairReading {
  const at = (i: number) => points[i]!
  const isHair = (x: number, y: number) => {
    const column = Math.round(x)
    const row = Math.round(y)
    if (column < 0 || row < 0 || column >= mask.width || row >= mask.height) return false
    return mask.data[row * mask.width + column] !== 0
  }

  const top = at(MESH.top)
  const chin = at(MESH.chin)
  const brow = at(MESH.brow)
  const faceLength = distance(top, chin)
  const cheek = distance(at(MESH.cheek[0]), at(MESH.cheek[1]))
  // Eixos do próprio rosto: funciona com a cabeça um pouco inclinada.
  const up = { x: (top.x - chin.x) / faceLength, y: (top.y - chin.y) / faceLength }
  const side = { x: -up.y, y: up.x }
  const along = (from: Point, rise: number, shift: number): Point => ({
    x: from.x + up.x * rise * faceLength + side.x * shift * cheek,
    y: from.y + up.y * rise * faceLength + side.y * shift * cheek,
  })

  const STEP = 0.01
  const columns = [-0.12, -0.06, 0, 0.06, 0.12].map((shift) => {
    let start: number | null = null
    let end: number | null = null
    let run = 0
    for (let rise = 0; rise <= 1.6; rise += STEP) {
      const p = along(brow, rise, shift)
      if (isHair(p.x, p.y)) {
        run++
        // Três passos seguidos: ignora ruído e fios soltos.
        if (run === 3 && start === null) start = rise - 2 * STEP
        if (start !== null) end = rise
      } else run = 0
    }
    return { start, end }
  })
  const starts = columns.flatMap((c) => (c.start === null ? [] : [c.start])).sort((a, b) => a - b)
  const ends = columns.flatMap((c) => (c.end === null ? [] : [c.end])).sort((a, b) => a - b)
  const hairline = starts.length >= 3 ? starts[Math.floor(starts.length / 2)]! : null
  const crown = ends.length >= 3 ? ends[Math.floor(ends.length / 2)]! : null

  const extent = (edge: Point, direction: 1 | -1) => {
    let best = 0
    for (const rise of [0, 0.08, 0.16, 0.24]) {
      let reach = 0
      for (let shift = 0; shift <= 0.6; shift += STEP) {
        const p = along(edge, rise, direction * shift)
        if (isHair(p.x, p.y)) reach = shift
      }
      best += reach / 4
    }
    return best
  }
  // `side` aponta para a direita da imagem quando o rosto está em pé.
  const [left, right] = at(MESH.cheek[0]).x < at(MESH.cheek[1]).x ? MESH.cheek : [MESH.cheek[1], MESH.cheek[0]]
  const sideVolume = (extent(at(left), -1) + extent(at(right), 1)) / 2

  let low = 0
  let samples = 0
  for (const direction of [-1, 1]) {
    for (let shift = 0.35; shift <= 0.75; shift += 0.04) {
      const p = along(chin, -0.04, direction * shift)
      samples++
      if (isHair(p.x, p.y)) low++
    }
  }

  return {
    visible: hairline !== null || sideVolume > 0.05,
    foreheadHeight: hairline,
    topVolume: hairline !== null && crown !== null ? crown - hairline : 0,
    sideVolume,
    belowChin: low / samples > 0.25,
  }
}

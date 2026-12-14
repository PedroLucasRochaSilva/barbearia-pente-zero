import { FaceLandmarker, ImageSegmenter, type NormalizedLandmark } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import {
  cameraDistance,
  classifyShape,
  distance,
  FACE_OVAL,
  levelFace,
  measureFace,
  medianMetrics,
  MESH,
  poseFrom,
  type PhotoSource,
  type Point,
  type Point3,
} from '@/domain/barberAi/geometry'
import { readHair, type Mask } from '@/domain/barberAi/hair'
import { findIssues, LIMITS, lightOf, sharpnessOf, toGray, type QualityIssue } from '@/domain/barberAi/quality'
import { PORTRAIT, type FaceReading } from '@/domain/barberAi/types'

/** Lado maior da foto antes da detecção. Fotos de celular têm 4000 px e só gastariam memória. */
const MAX_SIDE = 1800
/** Largura do rosto em que a nitidez é medida, para comparar fotos de tamanhos diferentes. `LIMITS.sharpness` vale só para ela. */
const SHARPNESS_WIDTH = 100

interface Models {
  face: FaceLandmarker
  hair: ImageSegmenter
}

let models: Promise<Models> | undefined

/**
 * Baixa os modelos uma vez, do próprio site. A foto é lida no aparelho: nada aqui faz envio.
 * Depois de uma falha (conexão, por exemplo), a próxima chamada tenta de novo.
 */
export function loadModels(): Promise<Models> {
  models ??= createModels().catch((error: unknown) => {
    models = undefined
    throw error
  })
  return models
}

async function createModels(): Promise<Models> {
  const wasm = { wasmLoaderPath, wasmBinaryPath }
  // Em sequência: os dois usam o mesmo carregador global do WebAssembly.
  const face = await FaceLandmarker.createFromOptions(wasm, {
    baseOptions: { modelAssetPath: '/modelos/face_landmarker.task', delegate: 'CPU' },
    runningMode: 'IMAGE',
    numFaces: 3,
    outputFacialTransformationMatrixes: true,
  })
  const hair = await ImageSegmenter.createFromOptions(wasm, {
    baseOptions: { modelAssetPath: '/modelos/hair_segmenter.tflite', delegate: 'CPU' },
    runningMode: 'IMAGE',
    outputCategoryMask: true,
    outputConfidenceMasks: false,
  })
  return { face, hair }
}

export interface Portrait {
  /** Retrato 4:5 em volta do rosto, sem metadados e com menos fundo. */
  canvas: HTMLCanvasElement
  /** Os 478 pontos, em pixels do retrato. */
  points: Point[]
  hairMask: Mask
  /** Quantos quadros entraram na medida. */
  frames: number
  reading: FaceReading
}

export type PhotoCheck = { ok: true; portrait: Portrait } | { ok: false; issues: QualityIssue[] }

function newCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas indisponível')
  return { canvas, context }
}

/** Abre a foto reduzida e na orientação certa, que é o padrão do `createImageBitmap`. `null` se o navegador não lê o arquivo. */
async function openPhoto(file: Blob) {
  const image = await createImageBitmap(file).catch(() => null)
  if (!image) return null
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const { canvas, context } = newCanvas(image.width * scale, image.height * scale)
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvas
}

const toPixels = (landmarks: NormalizedLandmark[], width: number, height: number): Point3[] =>
  landmarks.map((l) => ({ x: l.x * width, y: l.y * height, z: l.z * width }))

const faceHeight = (points: Point[]) => distance(points[MESH.top]!, points[MESH.chin]!)

function portraitFrame(points: Point[], photo: HTMLCanvasElement) {
  const face = faceHeight(points)
  const height = Math.min(face * 2.5, photo.height, photo.width * 1.25)
  const width = height * 0.8
  const centerX = (points[MESH.cheek[0]]!.x + points[MESH.cheek[1]]!.x) / 2
  const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max)
  return {
    x: clamp(centerX - width / 2, photo.width - width),
    y: clamp(points[MESH.top]!.y - face * 0.8, photo.height - height),
    width,
    height,
  }
}

function boundsOf(points: Point[]) {
  const outline = FACE_OVAL.map((i) => points[i]!)
  const xs = outline.map((p) => p.x)
  const ys = outline.map((p) => p.y)
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
}

function segmentHair(segmenter: ImageSegmenter, canvas: HTMLCanvasElement): Mask {
  const result = segmenter.segment(canvas)
  const mask = result.categoryMask
  if (!mask) throw new Error('Segmentação sem máscara')
  // Cópia: o array pertence ao resultado e deixa de valer depois do close().
  const copy = { width: mask.width, height: mask.height, data: Uint8Array.from(mask.getAsUint8Array()) }
  result.close()
  return copy
}

/**
 * Mede um quadro extra da câmera. Fica de fora (`null`) se o rosto sumiu, girou ou mudou muito de tamanho:
 * aí já não é a mesma pose do quadro principal.
 */
async function measureExtra(file: Blob, source: PhotoSource, mainSize: number, face: FaceLandmarker) {
  const photo = await openPhoto(file)
  if (!photo) return null
  const found = face.detect(photo)
  const landmarks = found.faceLandmarks[0]
  const matrix = found.facialTransformationMatrixes[0]?.data
  if (found.faceLandmarks.length !== 1 || !landmarks || !matrix) return null
  const points = toPixels(landmarks, photo.width, photo.height)
  const size = faceHeight(points)
  const pose = poseFrom(matrix)
  if (Math.abs(size / mainSize - 1) > 0.15) return null
  if (Math.abs(pose.yaw) > LIMITS.yaw || Math.abs(pose.pitch) > LIMITS.pitch || Math.abs(pose.roll) > LIMITS.roll) return null
  return measureFace(levelFace(points, matrix), cameraDistance(source, size, Math.max(photo.width, photo.height)))
}

/**
 * Encontra o rosto, confere se a foto serve e mede. Tudo no navegador.
 * `extras`: quadros seguintes da câmera; as medidas viram a mediana de todos os que servirem.
 */
export async function checkPhoto(file: Blob, source: PhotoSource, extras: readonly Blob[] = []): Promise<PhotoCheck> {
  const photo = await openPhoto(file)
  if (!photo) return { ok: false, issues: ['ilegivel'] }
  const { face, hair } = await loadModels()

  const found = face.detect(photo)
  const people = found.faceLandmarks
    .map((landmarks, i) => ({
      points: toPixels(landmarks, photo.width, photo.height),
      matrix: found.facialTransformationMatrixes[i]?.data,
    }))
    .sort((a, b) => faceHeight(b.points) - faceHeight(a.points))
  const main = people[0]
  if (!main?.matrix) return { ok: false, issues: ['sem-rosto'] }

  const size = faceHeight(main.points)
  const box = boundsOf(main.points)
  const boxWidth = box.right - box.left
  const boxHeight = box.bottom - box.top
  const sample = newCanvas(SHARPNESS_WIDTH, (SHARPNESS_WIDTH * boxHeight) / boxWidth)
  sample.context.drawImage(photo, box.left, box.top, boxWidth, boxHeight, 0, 0, sample.canvas.width, sample.canvas.height)
  const { data } = sample.context.getImageData(0, 0, sample.canvas.width, sample.canvas.height)
  const gray = toGray(data, sample.canvas.width, sample.canvas.height)

  const frame = portraitFrame(main.points, photo)
  const issues = findIssues({
    pose: poseFrom(main.matrix),
    facePixels: size,
    faceInsideFrame:
      box.left >= frame.x && box.right <= frame.x + frame.width && box.top >= frame.y && box.bottom <= frame.y + frame.height,
    // Gente pequena ao fundo não atrapalha: o recorte tira quase tudo.
    otherFaces: people.slice(1).filter((p) => faceHeight(p.points) > size * 0.5).length,
    light: lightOf(gray),
    sharpness: sharpnessOf(gray),
  })
  if (issues.length > 0) return { ok: false, issues }

  const { canvas, context } = newCanvas(PORTRAIT.width, PORTRAIT.height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(photo, frame.x, frame.y, frame.width, frame.height, 0, 0, canvas.width, canvas.height)
  const zoom = canvas.width / frame.width
  const points = main.points.map((p) => ({ x: (p.x - frame.x) * zoom, y: (p.y - frame.y) * zoom }))
  const hairMask = segmentHair(hair, canvas)
  const measured = [measureFace(levelFace(main.points, main.matrix), cameraDistance(source, size, Math.max(photo.width, photo.height)))]
  for (const extra of extras) {
    const metrics = await measureExtra(extra, source, size, face)
    if (metrics) measured.push(metrics)
  }
  const metrics = medianMetrics(measured)
  return {
    ok: true,
    portrait: {
      canvas,
      points,
      hairMask,
      frames: measured.length,
      reading: { metrics, shapes: classifyShape(metrics), hair: readHair(points, hairMask) },
    },
  }
}

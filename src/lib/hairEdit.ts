import { distance, FACE_OVAL, MESH } from '@/domain/barberAi/geometry'
import { STYLE_GUIDES } from '@/domain/barberAi/styles'
import { PORTRAIT } from '@/domain/barberAi/types'
import type { Portrait } from './faceVision'

const { width, height } = PORTRAIT

function layer(scale = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas indisponível')
  context.imageSmoothingQuality = 'high'
  return { canvas, context }
}

/** Reduz pela metade três vezes e amplia de volta. O filtro blur do canvas não existe no Safari. */
function soften(source: HTMLCanvasElement) {
  let current = source
  let result = layer()
  for (const scale of [1 / 2, 1 / 4, 1 / 8, 1 / 4, 1 / 2, 1]) {
    result = layer(scale)
    result.context.drawImage(current, 0, 0, result.canvas.width, result.canvas.height)
    current = result.canvas
  }
  return result
}

/**
 * Onde o cabelo pode mudar, em branco sobre transparente: o cabelo atual, o espaço em volta da cabeça
 * e a testa (para franja). Da sobrancelha para baixo, o rosto fica de fora.
 */
function editableArea({ points, hairMask }: Portrait, longNape: boolean): HTMLCanvasElement {
  const at = (i: number) => points[i]!
  const cheek = distance(at(MESH.cheek[0]), at(MESH.cheek[1]))
  const face = distance(at(MESH.top), at(MESH.chin))
  const tilt = Math.atan2(at(MESH.chin).x - at(MESH.top).x, at(MESH.chin).y - at(MESH.top).y)

  const hair = layer()
  const pixels = hair.context.createImageData(width, height)
  for (let i = 0; i < width * height; i++) if (hairMask.data[i]) pixels.data.fill(255, i * 4, i * 4 + 4)
  hair.context.putImageData(pixels, 0, 0)

  const area = layer()
  const ctx = area.context
  // Engrossa o cabelo, para o corte novo não herdar a borda do antigo.
  for (const reach of [0, 0.02, 0.045, 0.07]) {
    for (let step = 0; step < 32; step++) {
      const angle = (step / 32) * Math.PI * 2
      ctx.drawImage(hair.canvas, Math.cos(angle) * reach * cheek, Math.sin(angle) * reach * cheek)
    }
  }

  ctx.fillStyle = '#fff'
  // Entre as laterais do rosto, na altura da sobrancelha: com a cabeça um pouco virada, o nariz não fica no meio.
  const center = { x: (at(MESH.cheek[0]).x + at(MESH.cheek[1]).x) / 2, y: at(MESH.brow).y }
  ctx.save()
  ctx.translate(center.x, center.y)
  ctx.rotate(-tilt)
  ctx.beginPath()
  ctx.ellipse(0, -face * 0.18, cheek * 0.74, face * 0.72, 0, 0, Math.PI * 2)
  if (longNape) {
    // Duas faixas, da orelha ao ombro, deixando o pescoço de fora.
    ctx.rect(-cheek * 0.68, 0, cheek * 0.3, face * 1.05)
    ctx.rect(cheek * 0.38, 0, cheek * 0.3, face * 1.05)
  }
  ctx.fill()
  ctx.restore()

  // Protege o rosto: contorno da malha, cortado um pouco acima das sobrancelhas.
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.translate(center.x, center.y)
  ctx.rotate(-tilt)
  ctx.beginPath()
  ctx.rect(-width * 2, -face * 0.07, width * 4, height * 4)
  ctx.clip()
  ctx.rotate(tilt)
  ctx.translate(-center.x, -center.y)
  ctx.beginPath()
  FACE_OVAL.forEach((i, n) => (n === 0 ? ctx.moveTo(at(i).x, at(i).y) : ctx.lineTo(at(i).x, at(i).y)))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  return area.canvas
}

export interface EditInput {
  photo: string
  mask: string
  area: HTMLCanvasElement
}

const base64Of = (canvas: HTMLCanvasElement, type: string, quality?: number) => canvas.toDataURL(type, quality).split(',')[1]!

export const portraitJpeg = (portrait: Portrait) => base64Of(portrait.canvas, 'image/jpeg', 0.9)

/** Foto e máscara no formato que o editor de imagens pede. */
export function editInput(portrait: Portrait, slug: string): EditInput {
  const area = editableArea(portrait, STYLE_GUIDES[slug]?.longNape ?? false)
  const { canvas, context } = layer()
  context.fillStyle = '#000'
  context.fillRect(0, 0, width, height)
  context.drawImage(area, 0, 0)
  return { photo: portraitJpeg(portrait), mask: base64Of(canvas, 'image/png'), area }
}

/**
 * Cola na foto original só a área do cabelo da imagem gerada, com a borda esfumada. O rosto do resultado
 * é sempre o da foto do cliente, mesmo que o editor tenha mexido nele.
 */
export async function composeSimulation(portrait: Portrait, area: HTMLCanvasElement, generated: Blob): Promise<Blob> {
  const image = await createImageBitmap(generated)
  const hair = soften(area)
  hair.context.globalCompositeOperation = 'source-in'
  hair.context.drawImage(image, 0, 0, width, height)
  image.close()

  const result = layer()
  result.context.drawImage(portrait.canvas, 0, 0)
  result.context.drawImage(hair.canvas, 0, 0)
  return new Promise((resolve, reject) =>
    result.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Imagem não gerada'))), 'image/jpeg', 0.92),
  )
}

export function blobFrom(base64: string, type: string): Blob {
  return new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type })
}


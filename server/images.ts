import { Buffer } from 'node:buffer'

export interface ImageInfo {
  type: 'image/jpeg' | 'image/png'
  width: number
  height: number
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** Lê tipo e tamanho dos próprios bytes: o que o navegador declara não vale como prova. */
export function inspectImage(base64: string): ImageInfo | null {
  const bytes = Buffer.from(base64, 'base64')
  if (bytes.length > 24 && PNG.every((b, i) => bytes[i] === b)) {
    return { type: 'image/png', width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  // JPEG: pula os segmentos até o SOF, que guarda o tamanho.
  for (let i = 2; i + 9 < bytes.length && bytes[i] === 0xff; i += 2 + bytes.readUInt16BE(i + 2)) {
    const marker = bytes[i + 1]!
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { type: 'image/jpeg', height: bytes.readUInt16BE(i + 5), width: bytes.readUInt16BE(i + 7) }
    }
  }
  return null
}

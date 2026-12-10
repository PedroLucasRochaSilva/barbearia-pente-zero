import photos from '@/data/fotos.gen.json'

export function photoInfo(name: string) {
  const info = photos[name as keyof typeof photos]
  if (!info) throw new Error(`Foto "${name}" não existe. Inclua em scripts/fotos.json e rode otimizar-fotos.py.`)
  return info
}

export const srcSetOf = (name: string) =>
  photoInfo(name)
    .larguras.map((w) => `/fotos/${name}-${w}.webp ${w}w`)
    .join(', ')

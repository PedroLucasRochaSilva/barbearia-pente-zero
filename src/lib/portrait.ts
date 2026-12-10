const WIDTH = 800
const HEIGHT = 1000

/**
 * Corta a foto em 4:5 pelo centro e reduz para JPEG de 800x1000.
 * Redesenhar também remove os metadados do celular, como a localização. Falha se o navegador não abrir o arquivo.
 */
export async function toPortrait(file: Blob): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.max(WIDTH / image.width, HEIGHT / image.height)
  const w = image.width * scale
  const h = image.height * scale
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas indisponível')
  // PNG transparente viraria preto no JPEG.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.drawImage(image, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar a foto'))), 'image/jpeg', 0.84),
  )
}

export function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Falha ao ler a foto'))
    reader.readAsDataURL(blob)
  })
}

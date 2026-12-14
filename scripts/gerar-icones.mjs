// Gera os ícones do app a partir de public/icone.svg: node scripts/gerar-icones.mjs
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const svg = readFileSync(new URL('../public/icone.svg', import.meta.url), 'utf8')
const pente = svg.match(/<g[\s\S]*<\/g>/)?.[0]
if (!pente) throw new Error('public/icone.svg mudou: não achei o grupo do pente.')

const quadro = (miolo) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#000"/>${miolo}</svg>`)

// "maskable": o Android recorta um círculo; só os 80% centrais são seguros. O pente é reduzido para caber.
const reduzido = `<g transform="translate(16 16) scale(0.74) translate(-16 -16)">${pente}</g>`
const saida = (nome) => fileURLToPath(new URL(`../public/icones/${nome}`, import.meta.url))

const jobs = [
  ['icone-192.png', quadro(pente), 192],
  ['icone-512.png', quadro(pente), 512],
  ['icone-maskable-192.png', quadro(reduzido), 192],
  ['icone-maskable-512.png', quadro(reduzido), 512],
  // iOS: PNG opaco de 180x180 (o iOS pinta fundo preto sobre transparência).
  ['apple-touch-icon.png', quadro(pente), 180],
]
for (const [nome, entrada, lado] of jobs) {
  await sharp(entrada, { density: 600 }).resize(lado, lado).flatten({ background: '#000' }).removeAlpha().png().toFile(saida(nome))
  console.log(nome, lado)
}

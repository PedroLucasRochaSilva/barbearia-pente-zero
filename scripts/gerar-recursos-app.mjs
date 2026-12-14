// Gera as imagens-fonte do APK a partir de public/icone.svg, em assets/: node scripts/gerar-recursos-app.mjs
// Depois: npx @capacitor/assets generate --android
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const svg = readFileSync(new URL('../public/icone.svg', import.meta.url), 'utf8')
const pente = svg.match(/<g[\s\S]*<\/g>/)?.[0]
if (!pente) throw new Error('public/icone.svg mudou: não achei o grupo do pente.')
const out = (nome) => fileURLToPath(new URL(`../assets/${nome}`, import.meta.url))
const svgOf = (viewBox, miolo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${miolo}</svg>`)
const centrado = (escala) => `<g transform="translate(16 16) scale(${escala}) translate(-16 -16)">${pente}</g>`
const fundo = '<rect width="32" height="32" fill="#000"/>'

const render = (nome, miolo, lado, opaco) => {
  const img = sharp(svgOf('0 0 32 32', miolo), { density: 900 }).resize(lado, lado)
  return (opaco ? img.flatten({ background: '#000' }).removeAlpha() : img).png().toFile(out(nome))
}
await render('icon-only.png', fundo + pente, 1024, true)
await render('icon-background.png', fundo, 1024, true)
// Em primeiro plano adaptativo, só os 66% centrais são sempre visíveis.
await render('icon-foreground.png', centrado(0.62), 1024, false)
// Abertura: pente pequeno no centro de um fundo preto.
for (const nome of ['splash.png', 'splash-dark.png']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 3, background: '#000' } })
    .composite([{ input: await sharp(svgOf('0 0 32 32', centrado(1)), { density: 900 }).resize(720, 720).png().toBuffer(), gravity: 'center' }])
    .png()
    .toFile(out(nome))
}
console.log('assets/ pronto')

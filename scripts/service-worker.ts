import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'
import type { Plugin } from 'vite'

/** Arquivos que só o Barber AI usa (cerca de 9 MB): ficam fora da instalação e entram no cache no primeiro uso. */
export const isHeavy = (path: string) =>
  path.startsWith('/modelos/') || /\.wasm$/.test(path) || /\/(vision_wasm_internal|faceVision)-[^/]+\.js$/.test(path)

/** Arquivos guardados na instalação: o que o app precisa para abrir sem internet. */
export function isPrecached(path: string): boolean {
  if (isHeavy(path)) return false
  if (path === '/sw.js' || path.endsWith('.map')) return false
  // Uma página por rota para buscadores (/cortes/index.html, ...): o app usa só o index.html da raiz.
  if (path.endsWith('/index.html')) return path === '/index.html'
  if (path.startsWith('/fotos/') || path === '/compartilhar.jpg') return false
  return /^\/(assets\/|icones\/|index\.html|offline\.html|manifest\.webmanifest|icone\.svg)/.test(path)
}

function list(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? list(full) : [full]
  })
}

/** Depois do build, grava dist/sw.js com a lista de arquivos desta versão. A versão muda sozinha quando qualquer arquivo muda. */
export function serviceWorker(): Plugin {
  let outDir = 'dist'
  return {
    name: 'service-worker',
    apply: 'build',
    enforce: 'post',
    configResolved: (config) => {
      outDir = config.build.outDir
    },
    writeBundle() {
      const files = list(outDir).map((f) => ({ file: f, path: '/' + relative(outDir, f).split(sep).join(posix.sep) }))
      const precache = files.filter((f) => isPrecached(f.path)).sort((a, b) => a.path.localeCompare(b.path))
      const heavy = files.filter((f) => isHeavy(f.path)).map((f) => f.path).sort()
      const template = readFileSync(new URL('./sw.js', import.meta.url), 'utf8')
      const digest = (group: typeof files, seed = '') => {
        const hash = createHash('sha256').update(seed)
        for (const f of group) hash.update(f.path).update(readFileSync(f.file))
        return hash.digest('hex').slice(0, 12)
      }
      const inFolder = (folder: string) => files.filter((f) => f.path.startsWith(folder)).sort((a, b) => a.path.localeCompare(b.path))
      const code = template
        .replace("VERSION = '__VERSAO__'", `VERSION = '${digest(precache, template)}'`)
        .replace('pz-fotos-__FOTOS__', `pz-fotos-${digest(inFolder('/fotos/'))}`)
        .replace('pz-modelos-__MODELOS__', `pz-modelos-${digest(inFolder('/modelos/'))}`)
        .replace('PRECACHE = __PRECACHE__', () => `PRECACHE = ${JSON.stringify(precache.map((f) => f.path))}`)
        .replace('new Set(__PESADOS__)', () => `new Set(${JSON.stringify(heavy)})`)
      writeFileSync(join(outDir, 'sw.js'), code)
    },
  }
}

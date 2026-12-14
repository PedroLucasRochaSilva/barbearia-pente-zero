import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isHeavy, isPrecached } from '../scripts/service-worker.ts'
import { isInstalledApp, isNativeApp } from '@/lib/appMode'
import { detectPlatform, dismiss, REOFFER_MS, wasDismissed } from '@/lib/install'
import { getServerStatus } from '@/lib/barberAiApi'
import { handleBack } from '@/lib/nativeApp'

afterEach(() => vi.unstubAllGlobals())

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url))
const manifest = JSON.parse(read('public/manifest.webmanifest').toString()) as {
  name: string
  display: string
  background_color: string
  icons: { src: string; sizes: string; purpose: string }[]
}
const png = (path: string) => {
  const b = read(`public${path}`)
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), colorType: b[25] }
}

describe('manifesto e ícones', () => {
  it('é um app em tela cheia, preto, com nome da marca', () => {
    expect(manifest).toMatchObject({ short_name: 'Pente Zero', display: 'standalone', background_color: '#000000' })
  })
  it('cada ícone existe com o tamanho declarado, e há 192 e 512 comuns e "maskable"', () => {
    for (const icon of manifest.icons) {
      const { width, height } = png(icon.src)
      expect(`${width}x${height}`).toBe(icon.sizes)
    }
    for (const purpose of ['any', 'maskable']) {
      for (const size of ['192x192', '512x512']) {
        expect(manifest.icons.some((i) => i.purpose === purpose && i.sizes === size)).toBe(true)
      }
    }
  })
  it('o ícone do iPhone tem 180x180 e é opaco (sem canal alfa)', () => {
    expect(png('/icones/apple-touch-icon.png')).toEqual({ width: 180, height: 180, colorType: 2 })
  })
  it('a página aponta para o manifesto e traz as metatags do iOS', () => {
    const html = read('index.html').toString()
    for (const tag of ['rel="manifest"', 'rel="apple-touch-icon"', 'apple-mobile-web-app-capable', 'apple-mobile-web-app-status-bar-style']) {
      expect(html).toContain(tag)
    }
    expect(html).toContain('viewport-fit=cover')
  })
})

describe('o que o service worker guarda', () => {
  it.each(['/modelos/face_landmarker.task', '/modelos/hair_segmenter.tflite', '/assets/vision_wasm_internal-ab12.wasm', '/assets/faceVision-ab12.js'])(
    '%s só entra depois do primeiro uso',
    (path) => {
      expect(isHeavy(path)).toBe(true)
      expect(isPrecached(path)).toBe(false)
    },
  )
  it.each(['/assets/index-ab12.js', '/assets/index-ab12.css', '/index.html', '/offline.html', '/icones/icone-192.png'])('%s vem na instalação', (path) => {
    expect(isPrecached(path)).toBe(true)
  })
  it.each(['/fotos/x-480.webp', '/cortes/index.html', '/sw.js', '/api/barber-ai/status', '/compartilhar.jpg'])('%s não vem na instalação', (path) => {
    expect(isPrecached(path)).toBe(false)
  })
  it('o modelo do service worker nunca cacheia outro endereço, /api nem pedido que não seja GET', () => {
    const sw = read('scripts/sw.js').toString()
    expect(sw).toContain("request.method !== 'GET'")
    expect(sw).toContain('url.origin !== self.location.origin')
    expect(sw).toContain("startsWith('/api/')")
  })
})

describe('app instalado', () => {
  const env = (over: { standalone?: boolean; native?: boolean; display?: string }) => ({
    Capacitor: { isNativePlatform: () => over.native ?? false },
    navigator: { standalone: over.standalone },
    matchMedia: (q: string) => ({ matches: q.includes(over.display ?? 'nenhum') }),
  })
  it('reconhece PWA no Android, no iPhone e o APK', () => {
    expect(isInstalledApp(env({ display: 'standalone' }))).toBe(true)
    expect(isInstalledApp(env({ standalone: true }))).toBe(true)
    expect(isInstalledApp(env({ native: true }))).toBe(true)
    expect(isInstalledApp(env({}))).toBe(false)
    expect(isNativeApp({})).toBe(false)
  })
  it('no APK a IA paga aparece desligada sem consultar servidor', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('window', { Capacitor: { isNativePlatform: () => true } })
    vi.stubGlobal('fetch', fetch)
    expect(await getServerStatus()).toEqual({ analysis: false, simulation: false })
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('convite para instalar', () => {
  const safari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
  it('ensina só o Safari do iPhone, e reconhece Android', () => {
    expect(detectPlatform(safari, 'iPhone', 5)).toBe('ios-safari')
    expect(detectPlatform(safari.replace('Version/18.0', 'CriOS/130'), 'iPhone', 5)).toBe('outro')
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X) Version/18 Safari/605', 'MacIntel', 5)).toBe('ios-safari')
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile', 'Linux armv8l', 5)).toBe('android')
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0) Chrome/130', 'Win32', 0)).toBe('outro')
  })
  it('depois de fechado, só volta em 30 dias', () => {
    const store = new Map<string, string>()
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }
    expect(wasDismissed(1000, storage)).toBe(false)
    dismiss(1000, storage)
    expect(wasDismissed(1000 + REOFFER_MS - 1, storage)).toBe(true)
    expect(wasDismissed(1000 + REOFFER_MS + 1, storage)).toBe(false)
  })
})

describe('botão voltar do Android', () => {
  const run = (over: Partial<Parameters<typeof handleBack>[0]>) => {
    const log: string[] = []
    handleBack({
      canGoBack: () => false,
      goBack: () => void log.push('voltar'),
      goHome: () => void log.push('inicio'),
      atHome: () => false,
      exit: () => void log.push('sair'),
      closeDialog: () => false,
      ...over,
    })
    return log
  }
  it('fecha o diálogo aberto antes de qualquer coisa', () => {
    expect(run({ closeDialog: () => true, canGoBack: () => true })).toEqual([])
  })
  it('volta no histórico, depois vai ao início, e só no início sai do app', () => {
    expect(run({ canGoBack: () => true })).toEqual(['voltar'])
    expect(run({})).toEqual(['inicio'])
    expect(run({ atHome: () => true })).toEqual(['sair'])
  })
})

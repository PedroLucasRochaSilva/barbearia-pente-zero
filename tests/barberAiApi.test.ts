import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_SESSION, resumable } from '@/components/barberAi/session'
import { BarberAiError, ERROR_TEXT, getServerStatus, requestSimulation } from '@/lib/barberAiApi'

const answer = (make: () => Response | Promise<Response>) => vi.stubGlobal('fetch', vi.fn(async () => make()))
const siteHtml = () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } })
const body = { consent: true, photo: '', mask: '', slug: 'mullet' } as const
const codeOf = (promise: Promise<unknown>) => promise.then(() => 'ok', (error: unknown) => (error instanceof BarberAiError ? error.code : error))

afterEach(() => vi.unstubAllGlobals())

describe('conversa com o servidor', () => {
  it('lê o que está ligado', async () => {
    answer(() => Response.json({ analysis: true, simulation: false }))
    expect(await getServerStatus()).toEqual({ analysis: true, simulation: false })
  })
  it.each([
    ['hospedagem sem a função, que devolve o site', siteHtml],
    ['erro do servidor', () => Response.json({}, { status: 500 })],
    ['sem conexão', () => Promise.reject(new TypeError('rede'))],
  ])('trata como desligado: %s', async (_, make) => {
    answer(make)
    expect(await getServerStatus()).toEqual({ analysis: false, simulation: false })
  })
  it('traduz cada falha para um texto que a tela mostra', async () => {
    answer(() => Response.json({ error: 'limite' }, { status: 429 }))
    expect(await codeOf(requestSimulation(body))).toBe('limite')
    answer(() => Response.json({ error: 'novidade' }, { status: 500 }))
    expect(await codeOf(requestSimulation(body))).toBe('indisponivel')
    answer(siteHtml)
    expect(await codeOf(requestSimulation(body))).toBe('nao-configurado')
    answer(() => Promise.reject(new TypeError('rede')))
    expect(await codeOf(requestSimulation(body))).toBe('indisponivel')
    for (const text of Object.values(ERROR_TEXT)) expect(text).toMatch(/\.$/)
  })
})

describe('volta para a tela', () => {
  const shot = { file: new Blob(), source: 'camera' } as const
  it('não religa a câmera nem retoma uma análise sozinha', () => {
    expect(resumable({ ...EMPTY_SESSION, stage: { name: 'camera' } }).stage.name).toBe('inicio')
    expect(resumable({ ...EMPTY_SESSION, shot, stage: { name: 'camera' } }).stage.name).toBe('foto')
    expect(resumable({ ...EMPTY_SESSION, shot, stage: { name: 'analisando', step: 'ia', portrait: null } }).stage.name).toBe('foto')
  })
})

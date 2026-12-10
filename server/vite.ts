import { Readable } from 'node:stream'
import type { ReadableStream } from 'node:stream/web'
import type { Connect, Plugin } from 'vite'
import { API_PATH, createBarberAi, type ServerEnv } from './handler.ts'

/** Atende a API do Barber AI em `npm run dev` e `npm run preview`. Em produção, quem atende é a função do Netlify. */
export function barberAiServer(env: ServerEnv): Plugin {
  const handle = createBarberAi(env)
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    const url = new URL(req.originalUrl ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    if (!url.pathname.startsWith(`${API_PATH}/`)) return next()
    const gone = new AbortController()
    res.on('close', () => gone.abort())
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
    const request = new Request(url, {
      method: req.method,
      headers: Object.entries(req.headers).flatMap(([name, value]) => (typeof value === 'string' ? [[name, value] as [string, string]] : [])),
      body: hasBody ? (Readable.toWeb(req) as ReadableStream<Uint8Array> as BodyInit) : null,
      signal: gone.signal,
      // O Node exige isto para corpo em fluxo.
      ...(hasBody && { duplex: 'half' }),
    })
    handle(request, req.socket.remoteAddress ?? '').then(async (response) => {
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    }, next)
  }
  return {
    name: 'barber-ai',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}

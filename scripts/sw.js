/*
 * Service worker da Pente Zero. O modelo fica aqui; scripts/service-worker.ts troca __VERSAO__, __PRECACHE__ e
 * __PESADOS__ no build e grava o resultado em dist/sw.js.
 *
 * O que entra no cache, e o que nunca entra:
 *  - Código, estilos, fontes e ícones: guardados na instalação, para o app abrir na hora e sem internet.
 *  - Fotos do catálogo (/fotos): guardadas depois do primeiro uso.
 *  - Modelos do Barber AI (cerca de 9 MB): só depois que alguém usa o Barber AI.
 *  - NUNCA: outro endereço que não o do próprio site (Supabase, onde ficam agenda e fotos de barbeiros), /api, qualquer
 *    pedido que não seja GET. Fotos de clientes nunca saem da memória da aba.
 */
const VERSION = '__VERSAO__'
const SHELL = `pz-app-${VERSION}`
// O nome muda quando o conteúdo muda: esses arquivos não têm hash no nome, e sem isso uma foto trocada nunca chegaria.
const FOTOS = 'pz-fotos-__FOTOS__'
const MODELOS = 'pz-modelos-__MODELOS__'
const PRECACHE = __PRECACHE__
const PESADOS = new Set(__PESADOS__)
const MAX_FOTOS = 160

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      // "reload" ignora o cache HTTP: a versão guardada é sempre a que o servidor tem agora.
      .then((cache) => Promise.all(PRECACHE.map((url) => save(cache, url)))),
  )
  // Sem skipWaiting aqui: a versão nova espera a pessoa aceitar (mensagem SKIP_WAITING), para não recarregar no meio de um agendamento.
})

/** Se um arquivo falhar, a instalação inteira falha e a versão anterior continua valendo. */
async function save(cache, url) {
  const response = await fetch(new Request(url, { cache: 'reload' }))
  const html = response.headers.get('content-type')?.includes('text/html') ?? false
  // O servidor devolve o index.html para arquivos que não existem (publicação pela metade, por exemplo).
  if (!response.ok || html !== isPage(url)) throw new Error(`Não foi possível guardar ${url}`)
  // A hospedagem pode redirecionar /index.html para /, e o navegador recusa abrir página com resposta redirecionada.
  // Copiar o conteúdo para uma resposta nova tira essa marca.
  const clean = response.redirected ? new Response(await response.blob(), { headers: response.headers }) : response
  await cache.put(url, clean)
}

const isPage = (url) => url.endsWith('.html')

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('pz-') && ![SHELL, FOTOS, MODELOS].includes(name)) await caches.delete(name)
      }
      // Tira só o código de visão de versões antigas; trocar de versão não baixa os modelos de novo.
      const models = await caches.open(MODELOS)
      for (const request of await models.keys()) {
        if (!PESADOS.has(new URL(request.url).pathname)) await models.delete(request)
      }
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  // Só o próprio site. Qualquer outro endereço (Supabase, por exemplo) segue direto para a rede.
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return
  if (request.headers.has('range')) return

  if (request.mode === 'navigate') {
    // Arquivos soltos (robots.txt, sitemap.xml) não são páginas do app.
    if (/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('.html')) return
    return event.respondWith(openPage(request))
  }
  if (PESADOS.has(url.pathname)) return event.respondWith(cacheOnFirstUse(request, MODELOS, Infinity))
  if (url.pathname.startsWith('/fotos/')) return event.respondWith(cacheOnFirstUse(request, FOTOS, MAX_FOTOS))
  if (PRECACHE.includes(url.pathname)) return event.respondWith(fromShell(request))
})

/** Toda página do app é o mesmo index.html: o React Router desenha o resto. Abre na hora, com ou sem internet. */
async function openPage(request) {
  const cache = await caches.open(SHELL)
  const shell = await cache.match('/index.html', { ignoreVary: true })
  if (shell) return shell
  try {
    return await fetch(request)
  } catch {
    return (await cache.match('/offline.html', { ignoreVary: true })) ?? Response.error()
  }
}

async function fromShell(request) {
  const cache = await caches.open(SHELL)
  return (await cache.match(request, { ignoreSearch: true, ignoreVary: true })) ?? fetch(request)
}

/** Guarda só respostas boas e que não sejam HTML: o servidor devolve o index.html para endereços que não existem. */
async function cacheOnFirstUse(request, cacheName, limit) {
  const cache = await caches.open(cacheName)
  const hit = await cache.match(request, { ignoreVary: true })
  if (hit) return hit
  const response = await fetch(request)
  const type = response.headers.get('content-type') ?? ''
  if (response.status === 200 && response.type === 'basic' && !type.includes('text/html')) {
    await cache.put(request, response.clone())
    if (limit !== Infinity) {
      const keys = await cache.keys()
      for (const old of keys.slice(0, Math.max(0, keys.length - limit))) await cache.delete(old)
    }
  }
  return response
}

import type { Plugin } from 'vite'

/**
 * Limita as conexões da página ao próprio site e ao Supabase do projeto.
 *
 * O MediaPipe envia métricas de uso ao Google (não a foto) e não tem opção para desligar. O Barber AI promete
 * que nada sai do aparelho sem autorização, e é esta regra que garante isso. Para usar outro serviço no
 * navegador, como um medidor de visitas, inclua o endereço aqui.
 */
export function connectPolicy(supabaseUrl: string | undefined): Plugin {
  const allowed = ["'self'"]
  if (supabaseUrl) {
    const { origin, host } = new URL(supabaseUrl)
    allowed.push(origin, `wss://${host}`)
  }
  return {
    name: 'connect-policy',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: `connect-src ${allowed.join(' ')}` },
        injectTo: 'head-prepend',
      },
    ],
  }
}

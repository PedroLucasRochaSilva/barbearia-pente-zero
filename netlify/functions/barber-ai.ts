import { createBarberAi, type ServerEnv } from '../../server/handler.ts'

const handle = createBarberAi(process.env as ServerEnv)

export default (request: Request, context: { ip: string }) => handle(request, context.ip)

export const config = {
  path: '/api/barber-ai/*',
  // Cada instância da função tem a própria memória, então o limite de verdade fica na borda do Netlify.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}

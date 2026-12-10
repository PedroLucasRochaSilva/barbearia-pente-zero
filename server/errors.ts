import type { ServerError } from '../src/domain/barberAi/types.ts'

const STATUS: Record<ServerError, number> = {
  'nao-configurado': 503,
  'pedido-invalido': 400,
  origem: 403,
  limite: 429,
  recusado: 422,
  demora: 504,
  indisponivel: 502,
}

/** Falha com um código que a tela sabe explicar. `detail` vai só para o log e nunca leva dados do cliente. */
export class ApiFailure extends Error {
  readonly code: ServerError
  readonly status: number

  constructor(code: ServerError, detail = code as string) {
    super(detail)
    this.code = code
    this.status = STATUS[code]
  }
}

/**
 * Motivo escrito pela própria API, como falta de crédito. Vai só para o registro do servidor, cortado.
 * Chave recusada fica sem o texto, que poderia repetir a chave.
 */
export function reasonOf(status: number | undefined, body: unknown): string {
  if (status === 401) return 'chave recusada'
  const message = (body as { error?: { message?: unknown } } | null | undefined)?.error?.message
  return typeof message === 'string' ? message.replace(/\s+/g, ' ').slice(0, 300) : 'sem detalhe'
}

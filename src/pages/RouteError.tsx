import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import { Button } from '@/components/ui/Button'

/** Última barreira: erro de código ou página que não baixou (por exemplo, depois de uma nova versão). */
export function RouteError() {
  const error = useRouteError()
  useEffect(() => console.error(error), [error])
  return (
    <main className="faixa grid min-h-svh content-center">
      <h1 className="titulo-2">Esta página não abriu.</h1>
      <p className="mt-5 mb-8 max-w-[50ch] text-lg text-cinza">Pode ser a conexão ou uma atualização do site. Recarregar costuma resolver.</p>
      <div className="flex gap-3">
        <Button onClick={() => window.location.reload()}>Recarregar</Button>
        <Button variant="outline" onClick={() => window.location.assign('/')}>
          Ir para o início
        </Button>
      </div>
    </main>
  )
}

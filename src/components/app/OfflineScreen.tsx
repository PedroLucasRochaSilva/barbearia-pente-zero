import { WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'

/** Tela cheia para o que só funciona com internet, como ver horários e agendar. */
export function OfflineScreen({ what }: { what: string }) {
  return (
    <div role="alert" className="rounded-fio border border-linha p-8">
      <WifiOff aria-hidden="true" className="mb-4 size-8 text-ouro" />
      <p className="titulo-3">Você está sem internet.</p>
      <p className="mt-2 mb-6 max-w-[44ch] text-cinza">
        Para {what}, o app precisa de conexão. Conecte-se ao Wi-Fi ou aos dados do celular. Os cortes e as fotos já
        abertos continuam disponíveis.
      </p>
      <Button variant="outline" onClick={() => window.location.reload()}>
        Tentar de novo
      </Button>
    </div>
  )
}

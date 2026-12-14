import { WifiOff } from 'lucide-react'
import { useOnline } from '@/lib/appMode'

/** Faixa discreta quando a conexão cai. As telas que dependem da internet explicam por conta própria. */
export function OfflineBanner() {
  if (useOnline()) return null
  return (
    <div role="status" className="border-b border-linha bg-carvao py-2 text-[0.9375rem] text-cinza">
      <p className="faixa flex items-center gap-2">
        <WifiOff aria-hidden="true" className="size-4 shrink-0 text-ouro" />
        Sem internet. Horários e agendamento voltam quando a conexão voltar.
      </p>
    </div>
  )
}

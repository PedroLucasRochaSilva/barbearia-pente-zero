import { Download, RefreshCw, Share, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/Button'
import { useInstalledApp } from '@/lib/appMode'
import { cx } from '@/lib/cx'
import { detectPlatform, dismiss, promptInstall, useInstallEvent, wasDismissed, type InstallPlatform } from '@/lib/install'
import { applyUpdate, useUpdateReady } from '@/lib/serviceWorker'

const bar =
  'fixed inset-x-0 bottom-0 z-40 border-t border-linha bg-carvao pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3'

/** Avisos do app: versão nova pronta e convite para instalar. Um só lugar, para nunca se sobreporem. */
export function AppPrompts() {
  const installed = useInstalledApp()
  const updateReady = useUpdateReady()
  if (updateReady) return <UpdateBar installed={installed} />
  return installed ? null : <InstallInvite />
}

function UpdateBar({ installed }: { installed: boolean }) {
  return (
    // No app instalado, fica acima da barra de abas.
    <div role="status" className={cx(bar, installed && 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))] pb-3')}>
      <div className="faixa flex items-center justify-between gap-4">
        <p className="text-[0.9375rem]">Há uma versão nova do app.</p>
        <Button size="sm" onClick={applyUpdate}>
          <RefreshCw aria-hidden="true" className="size-4" />
          Atualizar
        </Button>
      </div>
    </div>
  )
}

function InstallInvite() {
  const { pathname } = useLocation()
  const [platform] = useState<InstallPlatform>(() =>
    detectPlatform(navigator.userAgent, navigator.platform, navigator.maxTouchPoints),
  )
  const event = useInstallEvent()
  const [hidden, setHidden] = useState(() => wasDismissed())
  const [late, setLate] = useState(false)

  useEffect(() => {
    // Discreto: só depois de alguns segundos de uso.
    const timer = window.setTimeout(() => setLate(true), 8000)
    return () => window.clearTimeout(timer)
  }, [])

  const canInstall = platform === 'ios-safari' || event !== null
  // Nunca no meio do agendamento ou do painel.
  const busy = pathname.startsWith('/agendar') || pathname.startsWith('/admin')
  if (hidden || !late || !canInstall || busy) return null

  const close = () => {
    dismiss()
    setHidden(true)
  }
  return (
    <aside aria-label="Instalar o app" className={bar}>
      <div className="faixa flex items-start gap-3">
        <div className="min-w-0 flex-1 text-[0.9375rem]">
          <p className="font-semibold">Instale o app da Pente Zero</p>
          {platform === 'ios-safari' ? (
            <p className="mt-1 text-cinza">
              Toque em <Share aria-label="Compartilhar" className="mx-0.5 inline size-4 -translate-y-px" /> no Safari e
              escolha <strong className="font-semibold text-branco">Adicionar à Tela de Início</strong>. Se o ícone não
              aparecer, toque antes nos três pontos.
            </p>
          ) : (
            <p className="mt-1 text-cinza">Abre mais rápido, direto da tela inicial.</p>
          )}
        </div>
        {event && (
          <Button
            size="sm"
            onClick={() => void promptInstall()}
          >
            <Download aria-hidden="true" className="size-4" />
            Instalar
          </Button>
        )}
        <button
          type="button"
          aria-label="Fechar convite"
          onClick={close}
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-fio transition-colors hover:bg-branco/10"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
    </aside>
  )
}

import { useSyncExternalStore } from 'react'

export type InstallPlatform = 'ios-safari' | 'android' | 'outro'

/** O convite só aparece onde há um jeito de instalar: Safari no iPhone/iPad ou um navegador que dispara beforeinstallprompt. */
export function detectPlatform(ua: string, platform: string, touchPoints: number): InstallPlatform {
  const ipadOs = platform === 'MacIntel' && touchPoints > 1
  if (/iPhone|iPad|iPod/.test(ua) || ipadOs) {
    // Chrome, Firefox, Edge e navegadores dentro de apps (Instagram, Facebook) têm outro caminho; só o Safari é ensinado.
    const notSafari = /CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line|MicroMessenger/.test(ua)
    return notSafari ? 'outro' : 'ios-safari'
  }
  return /Android/.test(ua) ? 'android' : 'outro'
}

const KEY = 'pz-convite-instalar'
/** Depois de fechar, o convite só volta daqui a 30 dias. */
export const REOFFER_MS = 30 * 24 * 60 * 60 * 1000

export function wasDismissed(now = Date.now(), storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): boolean {
  try {
    const at = Number(storage?.getItem(KEY))
    return Number.isFinite(at) && at > 0 && now - at < REOFFER_MS
  } catch {
    return false
  }
}

export function dismiss(now = Date.now(), storage: Pick<Storage, 'setItem'> | undefined = safeStorage()) {
  try {
    storage?.setItem(KEY, String(now))
  } catch {
    // Armazenamento bloqueado (modo privado): o convite só some até recarregar.
  }
}

function safeStorage(): Storage | undefined {
  try {
    return localStorage
  } catch {
    return undefined
  }
}

/** Evento não padronizado do Chromium. */
export interface InstallEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let offered: InstallEvent | null = null
const listeners = new Set<() => void>()
function setOffered(event: InstallEvent | null) {
  offered = event
  listeners.forEach((l) => l())
}

/** Chamado antes de desenhar a página: o navegador pode oferecer a instalação antes de o convite existir na tela. */
export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    setOffered(event as InstallEvent)
  })
  window.addEventListener('appinstalled', () => setOffered(null))
}

export const useInstallEvent = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    () => offered,
    () => null,
  )

/** Abre a janela de instalação do navegador. Cada evento só serve uma vez. */
export async function promptInstall() {
  const event = offered
  if (!event) return
  setOffered(null)
  await event.prompt()
}

import { useSyncExternalStore } from 'react'

interface Env {
  Capacitor?: { isNativePlatform?: () => boolean }
  navigator: { standalone?: boolean }
  matchMedia: (query: string) => { matches: boolean }
}

/** Dentro do APK (Capacitor). Sem importar a biblioteca: o site na web não carrega nada dela. */
export function isNativeApp(env: Pick<Env, 'Capacitor'> = typeof window === 'undefined' ? {} : (window as Pick<Env, 'Capacitor'>)): boolean {
  return env.Capacitor?.isNativePlatform?.() === true
}

/** Aberto pelo ícone da tela inicial (PWA) ou dentro do APK. */
export function isInstalledApp(env: Env = window as unknown as Env): boolean {
  return (
    isNativeApp(env) ||
    env.navigator.standalone === true ||
    env.matchMedia('(display-mode: standalone)').matches ||
    env.matchMedia('(display-mode: fullscreen)').matches
  )
}

const QUERIES = ['(display-mode: standalone)', '(display-mode: fullscreen)']

function subscribe(onChange: () => void) {
  const lists = QUERIES.map((q) => window.matchMedia(q))
  lists.forEach((l) => l.addEventListener('change', onChange))
  return () => lists.forEach((l) => l.removeEventListener('change', onChange))
}

/** Verdadeiro quando o site está rodando como app instalado. */
export const useInstalledApp = () => useSyncExternalStore(subscribe, () => isInstalledApp(), () => false)

function onlineSubscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/** Acompanha a conexão. `navigator.onLine` pode errar para o lado do "sim"; as telas de erro cobrem esse caso. */
export const useOnline = () => useSyncExternalStore(onlineSubscribe, () => navigator.onLine, () => true)

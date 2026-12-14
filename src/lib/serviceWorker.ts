import { useSyncExternalStore } from 'react'
import { isNativeApp } from './appMode'

let waiting: ServiceWorker | null = null
let reloadOnChange = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Há uma versão nova baixada e esperando o aval da pessoa. */
export const useUpdateReady = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    () => waiting !== null,
    () => false,
  )

/** Ativa a versão nova e recarrega. Só roda por pedido da pessoa, para não perder um agendamento em andamento. */
export function applyUpdate() {
  reloadOnChange = true
  waiting?.postMessage({ type: 'SKIP_WAITING' })
}

const HOUR = 60 * 60 * 1000

/**
 * Registra o service worker só no site publicado. No APK ele não existe: os arquivos já estão no aparelho,
 * e um cache por cima atrapalharia as atualizações do app.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  if (isNativeApp()) {
    void navigator.serviceWorker.getRegistrations().then((all) => all.forEach((r) => void r.unregister()))
    return
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // A primeira instalação também troca o controlador (clients.claim); só recarrega se a pessoa pediu.
    if (reloadOnChange) window.location.reload()
  })

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(
      (registration) => {
        const watch = (worker: ServiceWorker | null) => {
          if (!worker) return
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              waiting = worker
              emit()
            }
          })
        }
        if (registration.waiting && navigator.serviceWorker.controller) {
          waiting = registration.waiting
          emit()
        }
        watch(registration.installing)
        registration.addEventListener('updatefound', () => watch(registration.installing))

        // App instalado fica aberto por dias: confere versão nova ao voltar para ele e de hora em hora.
        const check = () => void registration.update().catch(() => undefined)
        document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check())
        window.setInterval(check, HOUR)
      },
      (error: unknown) => console.error('Service worker não registrou', error),
    )
  })
}

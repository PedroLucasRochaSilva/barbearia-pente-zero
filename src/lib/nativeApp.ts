import { isNativeApp } from './appMode'

interface Back {
  canGoBack: () => boolean
  goBack: () => void
  goHome: () => void
  atHome: () => boolean
  exit: () => void
  closeDialog: () => boolean
}

/** O que o botão voltar do Android faz: fecha o que está aberto, volta, vai ao início e só então sai do app. */
export function handleBack({ canGoBack, goBack, goHome, atHome, exit, closeDialog }: Back) {
  if (closeDialog()) return
  if (canGoBack()) return goBack()
  if (!atHome()) return goHome()
  exit()
}

/** Só no APK. O pacote do Capacitor é carregado sob demanda, para não pesar no site. */
export function initNativeApp(navigate: (to: string | number, options?: { replace?: boolean }) => unknown) {
  if (!isNativeApp()) return
  void import('@capacitor/app').then(({ App }) =>
    App.addListener('backButton', () =>
      handleBack({
        canGoBack: () => Boolean((window.history.state as { idx?: number } | null)?.idx),
        goBack: () => void navigate(-1),
        goHome: () => void navigate('/', { replace: true }),
        atHome: () => window.location.pathname === '/',
        exit: () => void App.exitApp(),
        closeDialog: () => {
          const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
          if (!dialog) return false
          // Dispara o mesmo evento da tecla Esc; se ninguém tratou, fecha.
          if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close()
          return true
        },
      }),
    ),
  )
}

import { createContext, use } from 'react'

export type ToastTone = 'success' | 'error'

interface ToastApi {
  success: (text: string) => void
  error: (text: string) => void
}

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const api = use(ToastContext)
  if (!api) throw new Error('useToast precisa do ToastProvider')
  return api
}

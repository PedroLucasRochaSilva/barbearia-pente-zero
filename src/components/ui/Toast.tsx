import { Check, CircleAlert } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastTone } from './toastContext'

interface Message {
  id: number
  tone: ToastTone
  text: string
}

const DURATION = 5000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null)
  const nextId = useRef(0)
  const region = useRef<HTMLDivElement>(null)

  const show = useCallback((tone: ToastTone, text: string) => {
    nextId.current += 1
    setMessage({ id: nextId.current, tone, text })
  }, [])

  useEffect(() => {
    if (!message) return
    // Reabrir o popover o põe acima de um diálogo aberto, que também vive na camada superior.
    // Sem suporte a popover, o aviso ainda aparece, como um elemento fixo comum.
    region.current?.hidePopover?.()
    region.current?.showPopover?.()
    const timer = setTimeout(() => setMessage(null), DURATION)
    return () => clearTimeout(timer)
  }, [message])

  const value = useMemo(
    () => ({ success: (text: string) => show('success', text), error: (text: string) => show('error', text) }),
    [show],
  )

  return (
    <ToastContext value={value}>
      {children}
      <div
        ref={region}
        popover="manual"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-auto bottom-[max(1rem,env(safe-area-inset-bottom))] m-0 flex w-auto justify-center overflow-visible border-0 bg-transparent p-0 sm:justify-end"
      >
        {message && (
          <p
            key={message.id}
            className="flex max-w-md items-center gap-3 rounded-fio bg-branco px-5 py-4 font-medium text-preto shadow-2xl transition-[opacity,translate] duration-300 ease-corte starting:translate-y-4 starting:opacity-0"
          >
            {message.tone === 'success' ? (
              <Check aria-hidden="true" className="size-5 shrink-0" />
            ) : (
              <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-[#b3261e]" />
            )}
            {message.text}
          </p>
        )}
      </div>
    </ToastContext>
  )
}

import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

interface DialogProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Janela modal nativa: o navegador prende o foco, fecha com Esc e devolve o foco ao sair. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Layout effect: a limpeza roda antes de o elemento sair da página, e só assim close() devolve o foco.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[min(46rem,calc(100dvh-2rem))] w-[min(34rem,calc(100vw-2rem))] scale-100 overscroll-contain rounded-fio border border-linha bg-grafite opacity-100 transition-[opacity,scale] duration-200 ease-corte backdrop:bg-preto/75 starting:scale-[0.97] starting:opacity-0"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id={titleId} className="titulo-3 text-2xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-fio text-cinza transition-colors hover:bg-branco/10 hover:text-branco"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

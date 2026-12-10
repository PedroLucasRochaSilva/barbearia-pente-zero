import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { cx } from '@/lib/cx'

interface CatalogRowProps {
  name: string
  detail: string
  aside?: ReactNode
  active: boolean
  saving: boolean
  onEdit: () => void
  onToggle: () => void
}

/** Linha de serviço ou barbeiro. Desativar tira do site sem apagar o histórico. */
export function CatalogRow({ name, detail, aside, active, saving, onEdit, onToggle }: CatalogRowProps) {
  const label = <span className="sr-only"> {name}</span>
  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 border-b border-linha py-5 md:grid-cols-[1fr_auto_auto]">
      <div className={cx('min-w-0', !active && 'text-cinza')}>
        <h2 className="titulo-3 break-words">
          {name}
          {!active && <span className="ml-3 rounded-fio bg-branco/8 px-2.5 py-1 text-sm font-medium">Desativado</span>}
        </h2>
        <p className="mt-1 text-cinza">{detail}</p>
      </div>
      <div className={cx(!active && 'opacity-60')}>{aside}</div>
      <div className="col-span-2 flex gap-2 max-md:*:flex-1 md:col-span-1">
        <Button variant="outline" size="sm" onClick={onEdit}>
          <span>Editar{label}</span>
        </Button>
        <Button variant="ghost" size="sm" disabled={saving} onClick={onToggle} className="md:w-28">
          <span>
            {active ? 'Desativar' : 'Ativar'}
            {label}
          </span>
        </Button>
      </div>
    </li>
  )
}

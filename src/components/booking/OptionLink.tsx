import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, type To } from 'react-router'
import { cx } from '@/lib/cx'

interface OptionLinkProps {
  to: To
  selected: boolean
  title: string
  description: string
  aside?: ReactNode
}

export function OptionLink({ to, selected, title, description, aside }: OptionLinkProps) {
  return (
    <Link
      to={to}
      aria-current={selected || undefined}
      className={cx(
        'flex items-center justify-between gap-5 rounded-fio border p-5 transition-[background-color,border-color,transform] duration-150 ease-corte active:scale-[0.99]',
        selected ? 'border-ouro bg-ouro/10' : 'border-linha bg-carvao hover:border-cinza hover:bg-grafite',
      )}
    >
      <span className="min-w-0">
        <span className="titulo-3 flex items-center gap-2 break-words">
          {title}
          {selected && <Check aria-hidden="true" className="size-5 shrink-0 text-ouro" />}
        </span>
        <span className="mt-1 block text-cinza">{description}</span>
      </span>
      {aside && <span className="shrink-0 text-right">{aside}</span>}
    </Link>
  )
}

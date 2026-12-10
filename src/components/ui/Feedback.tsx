import { CircleAlert, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { Button } from './Button'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx('animate-pulsar rounded-fio bg-grafite', className)} />
}

export function Loading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  const Icon = tone === 'error' ? CircleAlert : Info
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={cx('flex gap-3 rounded-fio border p-4 text-[0.9375rem]', tone === 'error' ? 'border-erro/60 text-erro' : 'border-linha text-cinza')}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-fio border border-linha p-8">
      <p className="titulo-3">Não foi possível carregar {what}.</p>
      <p className="mt-2 mb-6 text-cinza">Confira sua conexão e tente de novo.</p>
      <Button variant="outline" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-fio border border-dashed border-linha px-6 py-12">
      <p className="titulo-3">{title}</p>
      {children && <div className="mt-2 max-w-prose text-cinza">{children}</div>}
    </div>
  )
}

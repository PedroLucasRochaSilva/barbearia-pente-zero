import type { ReactNode } from 'react'

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="faixa pt-14 pb-10 md:pt-24 md:pb-16">
      <h1 className="titulo-1 max-w-[18ch]">{title}</h1>
      {children && <div className="mt-6 max-w-[58ch] text-lg text-cinza">{children}</div>}
    </div>
  )
}

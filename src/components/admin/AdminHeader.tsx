import type { ReactNode } from 'react'

export function AdminHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="titulo-2 text-3xl md:text-4xl">{title}</h1>
      {children}
    </div>
  )
}

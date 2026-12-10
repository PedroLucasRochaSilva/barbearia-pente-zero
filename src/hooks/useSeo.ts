import { useEffect } from 'react'
import type { PageSeo } from '@/config/seo'

/** Mantém o cabeçalho certo ao navegar sem recarregar. O primeiro HTML vem de scripts/static-head.ts. */
export function useSeo({ title, description }: PageSeo, options: { noIndex?: boolean } = {}) {
  const { noIndex = false } = options
  useEffect(() => {
    document.title = title
    const set = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value)
    set('meta[name="description"]', description)
    set('meta[property="og:title"]', title)
    set('meta[property="og:description"]', description)

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = new URL(window.location.pathname, canonical.href).href
  }, [title, description])

  useEffect(() => {
    if (!noIndex) return
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.append(meta)
    return () => meta.remove()
  }, [noIndex])
}

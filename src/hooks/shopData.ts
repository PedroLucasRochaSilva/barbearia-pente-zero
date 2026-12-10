import { createContext, use } from 'react'
import type { Catalog } from '@/domain/types'

interface ShopData {
  catalog: Catalog | undefined
  failed: boolean
  reload: () => void
  /** Muda a cada gravação, nesta aba ou em outra. Serve de dependência para recarregar a agenda. */
  version: number
  /** Chame depois de gravar: recarrega o catálogo e a agenda. */
  refresh: () => void
}

export const ShopDataContext = createContext<ShopData | null>(null)

export function useShopData(): ShopData {
  const data = use(ShopDataContext)
  if (!data) throw new Error('useShopData precisa do ShopDataProvider')
  return data
}

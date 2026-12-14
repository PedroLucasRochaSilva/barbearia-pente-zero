import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getRepository } from '@/services'
import { ShopDataContext } from './shopData'
import { useAsync } from './useAsync'

const loadCatalog = async () => (await getRepository()).getCatalog()

export function ShopDataProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0)
  const { data: catalog, failed, reload } = useAsync(loadCatalog)

  const refresh = useCallback(() => {
    setVersion((v) => v + 1)
    reload()
  }, [reload])

  // Voltou a conexão depois de uma falha: tenta de novo sem a pessoa precisar pedir.
  useEffect(() => {
    if (!failed) return
    window.addEventListener('online', reload)
    return () => window.removeEventListener('online', reload)
  }, [failed, reload])

  // No modo demonstração, o painel em outra aba grava no mesmo armazenamento.
  useEffect(() => {
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [refresh])

  const value = useMemo(() => ({ catalog, failed, reload, version, refresh }), [catalog, failed, reload, version, refresh])
  return <ShopDataContext value={value}>{children}</ShopDataContext>
}

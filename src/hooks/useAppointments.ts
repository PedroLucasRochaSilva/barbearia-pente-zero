import { useCallback } from 'react'
import { getRepository } from '@/services'
import { useShopData } from './shopData'
import { useAsync } from './useAsync'

export function useAppointments() {
  const { version } = useShopData()
  const load = useCallback(async () => {
    void version
    return (await getRepository()).listAppointments()
  }, [version])
  return useAsync(load)
}

import { useCallback } from 'react'
import { business } from '@/config/business'
import { BOOKING_WINDOW_DAYS } from '@/domain/availability'
import { addDays, shopClock } from '@/domain/time'
import { getRepository } from '@/services'
import { useShopData } from './shopData'
import { useAsync } from './useAsync'

/** Horários ocupados em toda a janela de agendamento. */
export function useBusy() {
  const { version } = useShopData()
  const load = useCallback(async () => {
    void version
    const today = shopClock(business.timeZone).date
    return (await getRepository()).getBusy(today, addDays(today, BOOKING_WINDOW_DAYS))
  }, [version])
  return useAsync(load)
}

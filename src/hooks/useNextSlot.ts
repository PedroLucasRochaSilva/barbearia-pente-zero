import { useMemo } from 'react'
import { business } from '@/config/business'
import { nextAvailable, pickBarber } from '@/domain/availability'
import { shopClock } from '@/domain/time'
import { useShopData } from './shopData'
import { useBusy } from './useBusy'

/** Primeiro horário livre de verdade para o primeiro serviço ativo do catálogo. */
export function useNextSlot() {
  const { catalog, failed } = useShopData()
  const busy = useBusy()

  const next = useMemo(() => {
    const service = catalog?.services.find((s) => s.active)
    if (!catalog || !busy.data || !service) return null
    const now = shopClock(business.timeZone)
    const found = nextAvailable({
      durationMin: service.durationMin,
      barbers: catalog.barbers,
      hours: catalog.hours,
      busy: busy.data,
      now,
    })
    if (!found) return null
    const barberId = pickBarber(found.slot, found.date, busy.data)
    const barber = catalog.barbers.find((b) => b.id === barberId)
    return barber ? { service, barber, date: found.date, start: found.slot.start, today: now.date } : null
  }, [catalog, busy.data])

  return { next, loading: !failed && !busy.failed && (!catalog || busy.loading) }
}

import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { business } from '@/config/business'
import { findCut } from '@/data/cuts'
import { availableSlots, BOOKING_WINDOW_DAYS, pickBarber, type Slot } from '@/domain/availability'
import { addDays, shopClock } from '@/domain/time'
import type { BusyInterval, Catalog, DateKey } from '@/domain/types'
import { ANY_BARBER, bookingSearch, readBookingParams, STEPS, type BookingParams, type Step } from './params'

/**
 * Interpreta a URL contra o catálogo e a agenda. Escolhas inválidas (serviço desativado, horário já
 * ocupado) são ignoradas, e a etapa nunca passa da primeira que falta preencher.
 */
export function useBooking(catalog: Catalog | undefined, busy: BusyInterval[] | undefined) {
  const [search] = useSearchParams()
  const params = useMemo(() => readBookingParams(search), [search])

  return useMemo(() => {
    const now = shopClock(business.timeZone)
    const services = catalog?.services.filter((s) => s.active) ?? []
    const barbers = catalog?.barbers.filter((b) => b.active) ?? []
    const service = services.find((s) => s.id === params.service)
    const anyBarber = params.barber === ANY_BARBER
    const barber = barbers.find((b) => b.id === params.barber)
    const barberChosen = anyBarber || barber !== undefined

    const days = new Map<DateKey, Slot[]>()
    if (catalog && busy && service && barberChosen) {
      for (let i = 0; i <= BOOKING_WINDOW_DAYS; i++) {
        const date = addDays(now.date, i)
        const candidates = barber ? [barber] : barbers
        days.set(date, availableSlots({ date, durationMin: service.durationMin, barbers: candidates, hours: catalog.hours, busy, now }))
      }
    }

    const firstOpenDay = [...days].find(([, slots]) => slots.length > 0)?.[0] ?? null
    const date = params.date && days.get(params.date)?.length ? params.date : firstOpenDay
    const slots = (date && days.get(date)) || []
    const slot = params.date === date ? slots.find((s) => s.start === params.time) : undefined
    const assignedId = slot && date && busy ? pickBarber(slot, date, busy) : undefined
    const assigned = barbers.find((b) => b.id === assignedId)

    const firstMissing: Step = !service ? 'servico' : !barberChosen ? 'barbeiro' : !slot ? 'horario' : 'dados'
    const step = STEPS[Math.min(STEPS.indexOf(params.step), STEPS.indexOf(firstMissing))]!

    // A URL pede a última etapa com um horário que saiu da agenda, mesmo sem a pessoa ter enviado nada.
    const slotLost = params.step === 'dados' && params.time !== null && firstMissing === 'horario'

    return {
      step,
      slotLost,
      firstMissing,
      today: now.date,
      services,
      barbers,
      days,
      slots,
      service,
      barber,
      anyBarber,
      date,
      slot,
      /** Quem vai atender: o escolhido, ou o mais livre quando não há preferência. */
      assigned,
      cut: findCut(params.cut),
      linkTo: (change: Partial<BookingParams>) => ({ search: `?${bookingSearch({ ...params, ...change })}` }),
    }
  }, [catalog, busy, params])
}

export type Booking = ReturnType<typeof useBooking>

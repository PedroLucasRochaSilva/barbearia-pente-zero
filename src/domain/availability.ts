import { addDays, weekdayOf } from './time'
import type { Barber, BusyInterval, Catalog, DateKey, Minutes, ShopClock } from './types'

/** De quanto em quanto tempo um atendimento pode começar. */
export const SLOT_STEP: Minutes = 30
/** Antecedência mínima para agendar no mesmo dia. */
export const MIN_LEAD: Minutes = 30
/** Até quantos dias à frente a agenda fica aberta. */
export const BOOKING_WINDOW_DAYS = 30

export interface Slot {
  start: Minutes
  /** Barbeiros livres durante todo o atendimento. */
  barberIds: string[]
}

interface Interval {
  start: Minutes
  end: Minutes
}

/** Intervalos que só se encostam (10:00–10:30 e 10:30–11:00) não conflitam. */
export const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end

export function isBarberFree(busy: BusyInterval[], barberId: string, date: DateKey, interval: Interval): boolean {
  return !busy.some((b) => b.barberId === barberId && b.date === date && overlaps(b, interval))
}

export function openingOn(hours: Catalog['hours'], date: DateKey): Interval | null {
  const day = hours.find((h) => h.weekday === weekdayOf(date))
  return day && day.open !== null && day.close !== null ? { start: day.open, end: day.close } : null
}

export function isWithinWindow(date: DateKey, today: DateKey): boolean {
  return date >= today && date <= addDays(today, BOOKING_WINDOW_DAYS)
}

interface DayQuery {
  date: DateKey
  durationMin: number
  /** Barbeiros considerados: um só, ou todos quando o cliente não tem preferência. */
  barbers: Barber[]
  hours: Catalog['hours']
  busy: BusyInterval[]
  now: ShopClock
}

/** Horários em que pelo menos um dos barbeiros consegue fazer o serviço inteiro. */
export function availableSlots({ date, durationMin, barbers, hours, busy, now }: DayQuery): Slot[] {
  const opening = openingOn(hours, date)
  if (!opening || !isWithinWindow(date, now.date)) return []

  const working = barbers.filter((b) => b.active && b.workDays.includes(weekdayOf(date)))
  const earliest = date === now.date ? now.minutes + MIN_LEAD : 0
  const slots: Slot[] = []

  for (let start = opening.start; start + durationMin <= opening.end; start += SLOT_STEP) {
    if (start < earliest) continue
    const interval = { start, end: start + durationMin }
    const barberIds = working.filter((b) => isBarberFree(busy, b.id, date, interval)).map((b) => b.id)
    if (barberIds.length > 0) slots.push({ start, barberIds })
  }
  return slots
}

/** Sem preferência de barbeiro, escolhe quem tem menos tempo ocupado no dia. */
export function pickBarber(slot: Slot, date: DateKey, busy: BusyInterval[]): string | undefined {
  const load = (id: string) =>
    busy.filter((b) => b.barberId === id && b.date === date).reduce((sum, b) => sum + b.end - b.start, 0)
  return [...slot.barberIds].sort((a, b) => load(a) - load(b))[0]
}

export function nextAvailable(query: Omit<DayQuery, 'date'>): { date: DateKey; slot: Slot } | null {
  for (let i = 0; i <= BOOKING_WINDOW_DAYS; i++) {
    const date = addDays(query.now.date, i)
    const [slot] = availableSlots({ ...query, date })
    if (slot) return { date, slot }
  }
  return null
}

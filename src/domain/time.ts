import type { DateKey, Minutes, ShopClock, Weekday } from './types'

const LOCALE = 'pt-BR'

/** Data e hora atuais no fuso da barbearia, seja qual for o fuso do visitante. */
export function shopClock(timeZone: string, now = new Date()): ShopClock {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '0'
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

// As contas com dias usam UTC ao meio-dia: nenhum fuso ou horário de verão muda o dia.
const toUtc = (date: DateKey) => new Date(`${date}T12:00:00Z`)

export function isDateKey(value: string | null | undefined): value is DateKey {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = toUtc(value)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
}

export function addDays(date: DateKey, days: number): DateKey {
  const d = toUtc(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const weekdayOf = (date: DateKey) => toUtc(date).getUTCDay() as Weekday

export function formatTime(minutes: Minutes): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0')
  return `${h}:${String(minutes % 60).padStart(2, '0')}`
}

const format = (date: DateKey, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...options }).format(toUtc(date))

export const formatDateLong = (date: DateKey) =>
  format(date, { weekday: 'long', day: 'numeric', month: 'long' })

export const formatDateShort = (date: DateKey) =>
  format(date, { day: '2-digit', month: '2-digit', year: 'numeric' })

export const formatMonth = (date: DateKey) => format(date, { month: 'long' })

export const formatWeekdayShort = (date: DateKey) => format(date, { weekday: 'short' }).replace('.', '')

export const dayOfMonth = (date: DateKey) => Number(date.slice(8))

/** "hoje", "amanhã" ou a data por extenso. */
export function formatDateRelative(date: DateKey, today: DateKey): string {
  if (date === today) return 'hoje'
  if (date === addDays(today, 1)) return 'amanhã'
  return formatDateLong(date)
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

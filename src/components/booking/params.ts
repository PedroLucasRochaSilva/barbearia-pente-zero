import { formatTime, isDateKey } from '@/domain/time'
import type { DateKey, Minutes } from '@/domain/types'

export const STEPS = ['servico', 'barbeiro', 'horario', 'dados'] as const
export type Step = (typeof STEPS)[number]

/** Valor de `barber` quando o cliente aceita qualquer barbeiro livre. */
export const ANY_BARBER = 'qualquer'

/** Tudo o que não é dado pessoal fica na URL: voltar, recarregar e compartilhar funcionam. */
export interface BookingParams {
  service: string | null
  barber: string | null
  date: DateKey | null
  time: Minutes | null
  cut: string | null
  step: Step
}

export function readBookingParams(search: URLSearchParams): BookingParams {
  const date = search.get('data')
  const time = /^(\d{2}):(\d{2})$/.exec(search.get('hora') ?? '')
  const step = search.get('etapa')
  return {
    service: search.get('servico'),
    barber: search.get('barbeiro'),
    date: isDateKey(date) ? date : null,
    time: time ? Number(time[1]) * 60 + Number(time[2]) : null,
    cut: search.get('corte'),
    step: STEPS.find((s) => s === step) ?? 'servico',
  }
}

export function bookingSearch({ service, barber, date, time, cut, step }: Partial<BookingParams>): string {
  const search = new URLSearchParams()
  if (service) search.set('servico', service)
  if (barber) search.set('barbeiro', barber)
  if (date) search.set('data', date)
  if (time != null) search.set('hora', formatTime(time))
  if (cut) search.set('corte', cut)
  if (step && step !== 'servico') search.set('etapa', step)
  return search.toString()
}

export const bookingUrl = (params: Partial<BookingParams>) => `/agendar?${bookingSearch(params)}`

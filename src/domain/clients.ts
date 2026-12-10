import { phoneDigits } from './validation'
import type { Appointment } from './types'

export interface Client {
  phone: string
  name: string
  /** Agendamentos não cancelados. */
  visits: number
  cancelled: number
  totalCents: number
  last: Appointment
}

const startsAt = (a: Appointment) => `${a.date} ${String(a.start).padStart(4, '0')}`

/** O telefone identifica o cliente; vale o nome do agendamento mais recente. */
export function clientsFrom(appointments: Appointment[]): Client[] {
  const groups = new Map<string, Appointment[]>()
  for (const a of appointments) {
    const phone = phoneDigits(a.clientPhone)
    groups.set(phone, [...(groups.get(phone) ?? []), a])
  }
  return [...groups]
    .map(([phone, list]) => {
      const kept = list.filter((a) => a.status !== 'cancelled')
      const last = list.reduce((a, b) => (startsAt(b) > startsAt(a) ? b : a))
      return {
        phone,
        name: last.clientName,
        visits: kept.length,
        cancelled: list.length - kept.length,
        totalCents: kept.reduce((sum, a) => sum + a.priceCents, 0),
        last,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

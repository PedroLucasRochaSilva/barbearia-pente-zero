import { useSearchParams } from 'react-router'
import type { Appointment, DateKey } from '@/domain/types'

export interface AgendaFilter {
  period: string
  status: string
  barber: string
}

/** Filtros na URL: recarregar ou voltar mantém a mesma lista. */
export function useAgendaFilters() {
  const [search, setSearch] = useSearchParams()
  const value: AgendaFilter = {
    period: search.get('periodo') ?? 'proximos',
    status: search.get('status') ?? '',
    barber: search.get('barbeiro') ?? '',
  }
  function set(key: 'periodo' | 'status' | 'barbeiro', next: string) {
    const params = new URLSearchParams(search)
    if (next) params.set(key, next)
    else params.delete(key)
    setSearch(params, { replace: true, preventScrollReset: true })
  }
  return { value, set }
}

export type AgendaFilterState = ReturnType<typeof useAgendaFilters>

export function filterAppointments(list: Appointment[], filter: AgendaFilter, today: DateKey): Appointment[] {
  const past = filter.period === 'passados'
  return list
    .filter((a) => (past ? a.date < today : filter.period === 'hoje' ? a.date === today : a.date >= today))
    .filter((a) => !filter.status || a.status === filter.status)
    .filter((a) => !filter.barber || a.barberId === filter.barber)
    .sort((a, b) => (past ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || a.start - b.start)
}

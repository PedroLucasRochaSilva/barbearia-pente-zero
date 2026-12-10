import { SelectField } from '@/components/ui/Field'
import { useShopData } from '@/hooks/shopData'
import type { AgendaFilterState } from './agendaFilter'

const periods = [
  { value: 'proximos', label: 'De hoje em diante' },
  { value: 'hoje', label: 'Só hoje' },
  { value: 'passados', label: 'Dias anteriores' },
]

const statuses = [
  { value: '', label: 'Todos' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'confirmed', label: 'Confirmados' },
  { value: 'cancelled', label: 'Cancelados' },
]

export function AgendaFilters({ filters }: { filters: AgendaFilterState }) {
  const { catalog } = useShopData()
  const { value, set } = filters
  return (
    <div className="mb-10 grid gap-4 sm:grid-cols-3">
      <SelectField label="Período" value={value.period} onChange={(e) => set('periodo', e.target.value)}>
        {periods.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </SelectField>
      <SelectField label="Status" value={value.status} onChange={(e) => set('status', e.target.value)}>
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </SelectField>
      <SelectField label="Barbeiro" value={value.barber} onChange={(e) => set('barbeiro', e.target.value)}>
        <option value="">Todos</option>
        {catalog?.barbers.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </SelectField>
    </div>
  )
}

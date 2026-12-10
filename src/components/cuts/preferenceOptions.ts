import type { Look, TopLength, Upkeep } from '@/data/cuts'

interface Option<T> {
  value: T
  label: string
}

export const upkeepOptions: readonly Option<Upkeep>[] = [
  { value: 'baixa', label: 'Uma vez por mês' },
  { value: 'média', label: 'A cada 2 ou 3 semanas' },
  { value: 'alta', label: 'Toda semana ou quase' },
]
export const topOptions: readonly Option<TopLength>[] = [
  { value: 'curto', label: 'Curto' },
  { value: 'médio', label: 'Médio' },
  { value: 'longo', label: 'Longo' },
]
export const lookOptions: readonly Option<Look>[] = [
  { value: 'clássico', label: 'Clássico' },
  { value: 'atual', label: 'Atual' },
  { value: 'marcante', label: 'Marcante' },
]

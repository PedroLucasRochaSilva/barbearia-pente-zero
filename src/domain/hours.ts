import { formatTime } from './time'
import type { OpeningHours } from './types'

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const

/** Junta dias seguidos com o mesmo horário: "Terça a sexta, 09:00 às 20:00". */
export function groupHours(hours: OpeningHours[]): { days: string; time: string }[] {
  // Começa na terça para que domingo e segunda, quando iguais, fiquem juntos no fim.
  const ordered = [...hours].sort((a, b) => ((a.weekday + 5) % 7) - ((b.weekday + 5) % 7))
  const groups: OpeningHours[][] = []
  for (const day of ordered) {
    const current = groups.at(-1)
    if (current?.[0]?.open === day.open && current?.[0]?.close === day.close) current?.push(day)
    else groups.push([day])
  }
  return groups.map((days) => {
    const first = days[0]!
    const last = days.at(-1)!
    const joiner = days.length === 2 ? 'e' : 'a'
    return {
      days: first === last ? WEEKDAYS[first.weekday] : `${WEEKDAYS[first.weekday]} ${joiner} ${WEEKDAYS[last.weekday].toLowerCase()}`,
      time: first.open === null || first.close === null ? 'Fechado' : `${formatTime(first.open)} às ${formatTime(first.close)}`,
    }
  })
}

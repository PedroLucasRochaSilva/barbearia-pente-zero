import { cuts, upkeepOf, type Cut, type Look, type TopLength, type Upkeep } from '@/data/cuts'

export interface Preferences {
  upkeep: Upkeep | null
  top: TopLength | null
  look: Look | null
}

export interface Suggestion {
  cut: Cut
  matches: number
}

/** Conta quantas preferências cada corte atende. É um filtro: não analisa foto nem rosto. */
export function suggestCuts(preferences: Preferences, limit = 3): Suggestion[] {
  return cuts
    .map((cut) => ({
      cut,
      matches:
        Number(preferences.upkeep === upkeepOf(cut)) +
        Number(preferences.top === cut.top) +
        Number(preferences.look === cut.look),
    }))
    .filter((s) => s.matches > 0)
    .sort((a, b) => b.matches - a.matches)
    .slice(0, limit)
}

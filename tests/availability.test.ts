import { describe, expect, it } from 'vitest'
import { openingHours } from '@/config/business'
import { seedBarbers } from '@/data/seed'
import { availableSlots, nextAvailable, overlaps, pickBarber } from '@/domain/availability'
import { addDays, formatDateRelative, isDateKey, shopClock } from '@/domain/time'
import type { BusyInterval } from '@/domain/types'

const WED = '2026-12-09'
const now = { date: WED, minutes: 8 * 60 }
const [davi, renan, caio] = seedBarbers as [(typeof seedBarbers)[0], (typeof seedBarbers)[0], (typeof seedBarbers)[0]]
const at = (h: number, m = 0) => h * 60 + m
const busy = (barberId: string, start: number, end: number, date = WED): BusyInterval => ({ barberId, date, start, end })
const base = { date: WED, durationMin: 30, barbers: [davi], hours: openingHours, busy: [] as BusyInterval[], now }
const starts = (q: Partial<typeof base>) => availableSlots({ ...base, ...q }).map((s) => s.start)

describe('availableSlots', () => {
  it('um serviço de 60 min às 10:00 bloqueia 10:30 e também 09:30 para outro de 60 min', () => {
    const result = starts({ durationMin: 60, busy: [busy('davi', at(10), at(11))] })
    expect(result).toContain(at(9))
    expect(result).not.toContain(at(9, 30))
    expect(result).not.toContain(at(10))
    expect(result).not.toContain(at(10, 30))
    expect(result).toContain(at(11))
  })

  it('o atendimento precisa terminar até o fechamento', () => {
    expect(starts({ durationMin: 150 }).at(-1)).toBe(at(17, 30))
    expect(starts({ durationMin: 30 }).at(-1)).toBe(at(19, 30))
  })

  it('não oferece horários passados nem em cima da hora', () => {
    expect(starts({ now: { date: WED, minutes: at(14, 10) } })[0]).toBe(at(15))
  })

  it('dia fechado, folga do barbeiro, passado e além da janela ficam vazios', () => {
    expect(starts({ date: '2026-12-13' })).toEqual([])
    expect(starts({ date: '2026-12-15', barbers: [caio] })).toEqual([])
    expect(starts({ date: '2026-12-08' })).toEqual([])
    expect(starts({ date: addDays(WED, 31) })).toEqual([])
  })

  it('sem preferência, o horário continua aberto enquanto alguém estiver livre', () => {
    const list = [busy('davi', at(10), at(11))]
    const slot = availableSlots({ ...base, barbers: [davi, renan], busy: list }).find((s) => s.start === at(10))!
    expect(slot.barberIds).toEqual(['renan'])
  })

  it('sem preferência, escolhe quem está com a agenda mais leve', () => {
    const list = [busy('davi', at(10), at(11))]
    expect(pickBarber({ start: at(15), barberIds: ['davi', 'renan'] }, WED, list)).toBe('renan')
  })

  it('barbeiro inativo não aparece', () => {
    expect(starts({ barbers: [{ ...davi, active: false }] })).toEqual([])
  })
})

describe('nextAvailable', () => {
  it('pula domingo e segunda depois do fechamento de sábado', () => {
    const result = nextAvailable({ ...base, now: { date: '2026-12-12', minutes: at(19) } })
    expect(result).toMatchObject({ date: '2026-12-15', slot: { start: at(9) } })
  })
})

describe('tempo', () => {
  it('intervalos que se encostam não conflitam', () => {
    expect(overlaps({ start: 600, end: 630 }, { start: 630, end: 660 })).toBe(false)
  })
  it('usa o dia da barbearia, não o do visitante', () => {
    expect(shopClock('America/Recife', new Date('2026-12-10T01:30:00Z'))).toEqual({ date: WED, minutes: at(22, 30) })
  })
  it('recusa datas impossíveis vindas da URL', () => {
    expect(isDateKey('2026-02-30')).toBe(false)
    expect(isDateKey('2026-12-09')).toBe(true)
    expect(isDateKey('abc')).toBe(false)
  })
  it('vira o mês em "amanhã"', () => {
    expect(formatDateRelative('2027-01-01', '2026-12-31')).toBe('amanhã')
  })
})

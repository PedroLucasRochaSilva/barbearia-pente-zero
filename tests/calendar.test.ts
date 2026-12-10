import { expect, it } from 'vitest'
import { appointmentToIcs } from '@/domain/calendar'
import { groupHours } from '@/domain/hours'
import { suggestCuts } from '@/domain/suggestions'
import { openingHours } from '@/config/business'

it('gera o evento com fuso da barbearia e vírgulas escapadas', () => {
  const ics = appointmentToIcs({
    id: 'abc', code: 'K7M2PQ', serviceId: 's', serviceName: 'Corte + barba', barberId: 'b', barberName: 'Davi',
    priceCents: 7500, date: '2026-12-10', start: 570, end: 645, cutSlug: null, clientName: 'Ana',
    clientPhone: '81912345678', status: 'pending', createdAt: '',
  })
  expect(ics).toContain('DTSTART;TZID=America/Recife:20261210T093000')
  expect(ics).toContain('DTEND;TZID=America/Recife:20261210T104500')
  expect(ics).toContain('LOCATION:Rua da Aurora' + String.fromCharCode(92) + ', Boa Vista')
})

it('resume o horário de funcionamento', () => {
  expect(groupHours(openingHours)).toEqual([
    { days: 'Terça a sexta', time: '09:00 às 20:00' },
    { days: 'Sábado', time: '08:00 às 18:00' },
    { days: 'Domingo e segunda', time: 'Fechado' },
  ])
})

it('sugere primeiro o corte que atende mais preferências', () => {
  const [first] = suggestCuts({ upkeep: 'baixa', top: 'longo', look: 'clássico' })
  expect(first).toMatchObject({ matches: 3 })
  expect(suggestCuts({ upkeep: null, top: null, look: null })).toEqual([])
})

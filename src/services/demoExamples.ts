import { business } from '@/config/business'
import { availableSlots, pickBarber } from '@/domain/availability'
import { addDays, shopClock } from '@/domain/time'
import { UserFacingError, type Repository } from './repository'

const examples = [
  { client: 'Exemplo Um', phone: '81900000001', service: 0, cut: 'mid-fade', confirm: true },
  { client: 'Exemplo Dois', phone: '81900000002', service: 3, cut: 'taper-fade', confirm: false },
  { client: 'Exemplo Três', phone: '81900000003', service: 2, cut: null, confirm: true },
  { client: 'Exemplo Um', phone: '81900000001', service: 5, cut: null, confirm: false },
  { client: 'Exemplo Quatro', phone: '81900000004', service: 1, cut: 'corte-americano', confirm: false },
  { client: 'Exemplo Cinco', phone: '81900000005', service: 6, cut: null, confirm: true },
]

/** Agenda os exemplos pelas mesmas regras do site, em vagas reais dos próximos dias. */
export async function bookExamples(repo: Repository): Promise<void> {
  const { services, barbers, hours } = await repo.getCatalog()
  const active = services.filter((s) => s.active)
  const now = shopClock(business.timeZone)
  let booked = 0

  for (const [i, example] of examples.entries()) {
    const service = active[example.service % active.length]
    if (!service) break
    const busy = await repo.getBusy(now.date, addDays(now.date, 14))
    for (let day = i % 3; day <= 14; day++) {
      const date = addDays(now.date, day)
      const slots = availableSlots({ date, durationMin: service.durationMin, barbers, hours, busy, now })
      const slot = slots[Math.floor(slots.length * ((i % 4) / 4))]
      const barberId = slot && pickBarber(slot, date, busy)
      if (!slot || !barberId) continue
      const appointment = await repo.book({
        serviceId: service.id,
        barberId,
        date,
        start: slot.start,
        cutSlug: example.cut,
        clientName: example.client,
        clientPhone: example.phone,
      })
      if (example.confirm) await repo.setStatus(appointment.id, 'confirmed')
      booked++
      break
    }
  }
  if (booked === 0) throw new UserFacingError('Não há vagas para criar exemplos. Ative um serviço e um barbeiro.')
}

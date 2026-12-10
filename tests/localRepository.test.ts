import { beforeEach, describe, expect, it } from 'vitest'
import { clientsFrom } from '@/domain/clients'
import { createLocalRepository } from '@/services/localRepository'
import { SlotTakenError, UserFacingError } from '@/services/repository'

function memoryStorage(): Storage {
  const map = new Map<string, string>()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null,
    get length() {
      return map.size
    },
  }
}

const request = {
  serviceId: 'corte-barba',
  barberId: 'davi',
  date: '2026-12-10',
  start: 600,
  cutSlug: 'mid-fade',
  clientName: ' Ana Teste ',
  clientPhone: '(81) 91234-5678',
}

let repo: ReturnType<typeof createLocalRepository>
beforeEach(() => {
  repo = createLocalRepository({
    storage: memoryStorage(),
    session: memoryStorage(),
    clock: () => ({ date: '2026-12-09', minutes: 480 }),
  })
})

describe('horário de funcionamento', () => {
  it('o horário salvo vale para o catálogo e para novos agendamentos', async () => {
    const { hours } = await repo.getCatalog()
    // 10/12/2026 é quinta-feira: fecha cedo e o corte de 10:00 deixa de caber.
    await repo.saveHours(hours.map((h) => (h.weekday === 4 ? { ...h, open: 540, close: 570 } : h)))
    expect((await repo.getCatalog()).hours.find((h) => h.weekday === 4)).toMatchObject({ open: 540, close: 570 })
    await expect(repo.book(request)).rejects.toBeInstanceOf(UserFacingError)
  })
})

describe('agendamento', () => {
  it('grava com preço e duração do catálogo', async () => {
    const a = await repo.book(request)
    expect(a).toMatchObject({ clientName: 'Ana Teste', clientPhone: '81912345678', end: 675, priceCents: 7500, status: 'pending' })
    expect(a.code).toMatch(/^[A-Z2-9]{6}$/)
  })

  it('de dois pedidos simultâneos para o mesmo horário, só um passa', async () => {
    const results = await Promise.allSettled([repo.book(request), repo.book(request)])
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected'])
    const rejected = results.find((r) => r.status === 'rejected') as PromiseRejectedResult
    expect(rejected.reason).toBeInstanceOf(SlotTakenError)
  })

  it('recusa sobreposição parcial, mas aceita outro barbeiro', async () => {
    await repo.book(request)
    await expect(repo.book({ ...request, serviceId: 'barba', start: 630 })).rejects.toBeInstanceOf(SlotTakenError)
    await expect(repo.book({ ...request, barberId: 'renan' })).resolves.toBeTruthy()
  })

  it('cancelar libera o horário, e reabrir respeita quem entrou no lugar', async () => {
    const first = await repo.book(request)
    await repo.setStatus(first.id, 'cancelled')
    expect(await repo.getBusy('2026-12-10', '2026-12-10')).toEqual([])
    await repo.book(request)
    await expect(repo.setStatus(first.id, 'confirmed')).rejects.toBeInstanceOf(SlotTakenError)
  })

  it('recusa dados inválidos, fora do expediente e serviço desativado', async () => {
    await expect(repo.book({ ...request, clientPhone: '123' })).rejects.toBeInstanceOf(UserFacingError)
    await expect(repo.book({ ...request, start: 300 })).rejects.toBeInstanceOf(UserFacingError)
    await expect(repo.book({ ...request, start: 607 })).rejects.toBeInstanceOf(UserFacingError)
    const service = (await repo.getCatalog()).services.find((s) => s.id === 'corte-barba')!
    await repo.saveService({ ...service, active: false })
    await expect(repo.book(request)).rejects.toBeInstanceOf(UserFacingError)
  })

  it('mudar o preço não altera agendamentos antigos', async () => {
    await repo.book(request)
    const service = (await repo.getCatalog()).services.find((s) => s.id === 'corte-barba')!
    await repo.saveService({ ...service, priceCents: 9900 })
    expect((await repo.listAppointments())[0]?.priceCents).toBe(7500)
    expect((await repo.book({ ...request, start: 900 })).priceCents).toBe(9900)
  })
})

it('agrupa clientes pelo telefone e não soma cancelados', async () => {
  await repo.book(request)
  const second = await repo.book({ ...request, start: 900, clientName: 'Ana T.' })
  await repo.setStatus(second.id, 'cancelled')
  expect(clientsFrom(await repo.listAppointments())).toMatchObject([
    { phone: '81912345678', name: 'Ana T.', visits: 1, cancelled: 1, totalCents: 7500 },
  ])
})

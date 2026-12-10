import { business, openingHours } from '@/config/business'
import { seedBarbers, seedServices } from '@/data/seed'
import { availableSlots, isBarberFree } from '@/domain/availability'
import { shopClock } from '@/domain/time'
import type { Appointment, Barber, OpeningHours, Service, ShopClock } from '@/domain/types'
import { toDataUrl } from '@/lib/portrait'
import { phoneDigits, validateName, validatePhone } from '@/domain/validation'
import { SlotTakenError, UserFacingError, type Repository } from './repository'

interface Database {
  services: Service[]
  barbers: Barber[]
  appointments: Appointment[]
  /** Ausente até o painel salvar o horário pela primeira vez. */
  hours?: OpeningHours[]
}

const DB_KEY = 'pente-zero:db:v1'
const SESSION_KEY = 'pente-zero:admin'
const DEMO_SESSION = { label: 'Modo demonstração' }

interface Options {
  storage: Storage
  session: Storage
  clock?: () => ShopClock
}

export interface LocalRepository extends Repository {
  mode: 'local'
  /** Apaga tudo e volta ao catálogo inicial. */
  reset(): Promise<void>
}

/** Sem caracteres que se confundem ao ler em voz alta (0/O, 1/I). */
function newCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return [...crypto.getRandomValues(new Uint8Array(6))].map((n) => alphabet[n % alphabet.length]).join('')
}

/** Uma escrita por vez, inclusive entre abas: duas abas não conseguem pegar o mesmo horário. */
function exclusive<T>(task: () => T): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks) {
    return navigator.locks.request(DB_KEY, async () => task()) as Promise<T>
  }
  return Promise.resolve().then(task)
}

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]
}

/** Modo demonstração: tudo fica no armazenamento deste navegador. */
export function createLocalRepository({
  storage,
  session,
  clock = () => shopClock(business.timeZone),
}: Options): LocalRepository {
  function read(): Database {
    const saved = storage.getItem(DB_KEY)
    if (saved) {
      try {
        const db = JSON.parse(saved) as Database
        // Dados gravados antes de existirem apresentação e foto.
        return { ...db, barbers: db.barbers.map((b) => ({ ...b, bio: b.bio ?? '', photoUrl: b.photoUrl ?? null })) }
      } catch {
        storage.removeItem(DB_KEY)
      }
    }
    return { services: seedServices, barbers: seedBarbers, appointments: [] }
  }

  function write(db: Database) {
    try {
      storage.setItem(DB_KEY, JSON.stringify(db))
    } catch {
      throw new UserFacingError('O navegador não deixou salvar. Libere espaço ou saia da navegação privada.')
    }
  }

  const active = (db: Database) => db.appointments.filter((a) => a.status !== 'cancelled')

  return {
    mode: 'local',

    async getCatalog() {
      const { services, barbers, hours } = read()
      return { services, barbers, hours: hours ?? openingHours }
    },

    async getBusy(from, to) {
      return active(read())
        .filter((a) => a.date >= from && a.date <= to)
        .map(({ barberId, date, start, end }) => ({ barberId, date, start, end }))
    },

    book(request) {
      return exclusive(() => {
        const invalid = validateName(request.clientName) ?? validatePhone(request.clientPhone)
        if (invalid) throw new UserFacingError(invalid)

        const db = read()
        const service = db.services.find((s) => s.id === request.serviceId && s.active)
        const barber = db.barbers.find((b) => b.id === request.barberId && b.active)
        if (!service || !barber) throw new UserFacingError('Esse serviço ou barbeiro não está mais disponível.')

        const { date, start } = request
        const interval = { start, end: start + service.durationMin }
        const busy = active(db)
        if (!isBarberFree(busy, barber.id, date, interval)) throw new SlotTakenError()

        const slots = availableSlots({
          date,
          durationMin: service.durationMin,
          barbers: [barber],
          hours: db.hours ?? openingHours,
          busy,
          now: clock(),
        })
        if (!slots.some((s) => s.start === start)) {
          throw new UserFacingError('Esse horário não está mais aberto para agendamento. Escolha outro.')
        }

        const appointment: Appointment = {
          ...interval,
          id: crypto.randomUUID(),
          code: newCode(),
          serviceId: service.id,
          serviceName: service.name,
          barberId: barber.id,
          barberName: barber.name,
          priceCents: service.priceCents,
          date,
          cutSlug: request.cutSlug,
          clientName: request.clientName.trim(),
          clientPhone: phoneDigits(request.clientPhone),
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
        write({ ...db, appointments: [...db.appointments, appointment] })
        return appointment
      })
    },

    async getSession() {
      return session.getItem(SESSION_KEY) ? DEMO_SESSION : null
    },
    async signIn() {
      session.setItem(SESSION_KEY, '1')
      return DEMO_SESSION
    },
    async signOut() {
      session.removeItem(SESSION_KEY)
    },

    async listAppointments() {
      return read().appointments
    },

    setStatus(id, status) {
      return exclusive(() => {
        const db = read()
        const target = db.appointments.find((a) => a.id === id)
        if (!target) throw new UserFacingError('Agendamento não encontrado. Atualize a página.')
        const others = active(db).filter((a) => a.id !== id)
        if (status !== 'cancelled' && !isBarberFree(others, target.barberId, target.date, target)) {
          throw new SlotTakenError()
        }
        write({ ...db, appointments: upsert(db.appointments, { ...target, status }) })
      })
    },

    saveService(service) {
      return exclusive(() => {
        const db = read()
        write({ ...db, services: upsert(db.services, service) })
      })
    },

    async saveBarber(barber, photo) {
      const photoUrl = photo ? await toDataUrl(photo) : photo === null ? null : barber.photoUrl
      return exclusive(() => {
        const db = read()
        write({ ...db, barbers: upsert(db.barbers, { ...barber, photoUrl }) })
      })
    },

    saveHours(hours) {
      return exclusive(() => write({ ...read(), hours }))
    },

    async reset() {
      storage.removeItem(DB_KEY)
    },
  }
}

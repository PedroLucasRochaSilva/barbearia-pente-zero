import { createClient, isAuthRetryableFetchError, type PostgrestError } from '@supabase/supabase-js'
import type { Appointment, AppointmentStatus, Barber, Service, Weekday } from '@/domain/types'
import { phoneDigits } from '@/domain/validation'
import { SlotTakenError, UserFacingError, type Repository } from './repository'

interface ServiceRow {
  id: string
  name: string
  description: string
  price_cents: number
  duration_min: number
  active: boolean
}

interface BarberRow {
  id: string
  name: string
  specialty: string
  bio: string
  photo_url: string | null
  work_days: number[]
  active: boolean
}

interface AppointmentRow {
  id: string
  code: string
  service_id: string
  service_name: string
  barber_id: string
  barber_name: string
  price_cents: number
  day: string
  start_min: number
  end_min: number
  cut_slug: string | null
  client_name: string
  client_phone: string
  status: AppointmentStatus
  created_at: string
}

const toAppointment = (r: AppointmentRow): Appointment => ({
  id: r.id,
  code: r.code,
  serviceId: r.service_id,
  serviceName: r.service_name,
  barberId: r.barber_id,
  barberName: r.barber_name,
  priceCents: r.price_cents,
  date: r.day,
  start: r.start_min,
  end: r.end_min,
  cutSlug: r.cut_slug,
  clientName: r.client_name,
  clientPhone: r.client_phone,
  status: r.status,
  createdAt: r.created_at,
})

const toService = (r: ServiceRow): Service => ({
  id: r.id,
  name: r.name,
  description: r.description,
  priceCents: r.price_cents,
  durationMin: r.duration_min,
  active: r.active,
})

const toBarber = (r: BarberRow): Barber => ({
  id: r.id,
  name: r.name,
  specialty: r.specialty,
  bio: r.bio,
  photoUrl: r.photo_url,
  workDays: r.work_days as Weekday[],
  active: r.active,
})

const PHOTO_BUCKET = 'equipe'
const EXCLUSION_VIOLATION = '23P01'
/** Código dos `raise exception` da migração: a mensagem já vem pronta para o usuário. */
const USER_MESSAGE = 'PZ001'

function fail(error: PostgrestError): never {
  if (error.code === EXCLUSION_VIOLATION) throw new SlotTakenError()
  if (error.code === USER_MESSAGE) throw new UserFacingError(error.message)
  throw new Error(error.message)
}

function unwrap<T>({ data, error }: { data: T | null; error: PostgrestError | null }): T {
  if (error) fail(error)
  return data as T
}

/** Usa o esquema de supabase/migrations. As regras de conflito e acesso ficam no banco. */
export function createSupabaseRepository(url: string, key: string): Repository {
  const client = createClient(url, key)

  async function requireAdmin(email: string | undefined) {
    const isAdmin = unwrap<boolean>(await client.rpc('is_admin'))
    return isAdmin ? { label: email ?? 'Administrador' } : null
  }

  return {
    mode: 'supabase',

    async getCatalog() {
      const [services, barbers, hours] = await Promise.all([
        client.from('services').select('*').order('created_at').order('id'),
        client.from('barbers').select('*').order('created_at').order('id'),
        client.from('business_hours').select('*').order('weekday'),
      ])
      return {
        services: unwrap<ServiceRow[]>(services).map(toService),
        barbers: unwrap<BarberRow[]>(barbers).map(toBarber),
        hours: unwrap<{ weekday: number; open_min: number | null; close_min: number | null }[]>(hours).map((h) => ({
          weekday: h.weekday as Weekday,
          open: h.open_min,
          close: h.close_min,
        })),
      }
    },

    async getBusy(from, to) {
      const rows = unwrap<{ barber_id: string; day: string; start_min: number; end_min: number }[]>(
        await client.rpc('busy_slots', { p_from: from, p_to: to }),
      )
      return rows.map((r) => ({ barberId: r.barber_id, date: r.day, start: r.start_min, end: r.end_min }))
    },

    async book(request) {
      const row = unwrap<AppointmentRow>(
        await client.rpc('book_appointment', {
          p_service_id: request.serviceId,
          p_barber_id: request.barberId,
          p_day: request.date,
          p_start_min: request.start,
          p_client_name: request.clientName.trim(),
          p_client_phone: phoneDigits(request.clientPhone),
          p_cut_slug: request.cutSlug,
        }),
      )
      return toAppointment(row)
    },

    async getSession() {
      const { data } = await client.auth.getSession()
      return data.session ? requireAdmin(data.session.user.email) : null
    },

    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password })
      if (error?.code === 'invalid_credentials') throw new UserFacingError('E-mail ou senha incorretos.')
      if (isAuthRetryableFetchError(error)) throw error
      if (error) throw new UserFacingError('Não foi possível entrar agora. Espere um minuto e tente de novo.')
      const session = await requireAdmin(data.user.email)
      if (!session) {
        await client.auth.signOut()
        throw new UserFacingError('Essa conta não tem acesso ao painel.')
      }
      return session
    },

    async signOut() {
      await client.auth.signOut()
    },

    async listAppointments() {
      const rows = unwrap<AppointmentRow[]>(
        await client.from('appointments').select('*').order('day', { ascending: false }).order('start_min').limit(1000),
      )
      return rows.map(toAppointment)
    },

    async setStatus(id, status) {
      unwrap(await client.from('appointments').update({ status }).eq('id', id))
    },

    async saveService(s) {
      unwrap(
        await client.from('services').upsert({
          id: s.id,
          name: s.name,
          description: s.description,
          price_cents: s.priceCents,
          duration_min: s.durationMin,
          active: s.active,
        }),
      )
    },

    async saveBarber(b, photo) {
      const bucket = client.storage.from(PHOTO_BUCKET)
      let photoUrl = photo === undefined ? b.photoUrl : null
      let uploaded: string | undefined
      if (photo) {
        // Nome novo a cada envio: o navegador e a CDN nunca mostram a foto antiga.
        uploaded = `${crypto.randomUUID()}.jpg`
        const { error } = await bucket.upload(uploaded, photo, { contentType: 'image/jpeg', cacheControl: '31536000' })
        if (error) throw new UserFacingError('Não foi possível enviar a foto. Nada foi salvo. Tente de novo.')
        photoUrl = bucket.getPublicUrl(uploaded).data.publicUrl
      }
      const { error } = await client.from('barbers').upsert({
        id: b.id,
        name: b.name,
        specialty: b.specialty,
        bio: b.bio,
        photo_url: photoUrl,
        work_days: b.workDays,
        active: b.active,
      })
      // Apaga o arquivo que sobrou: o novo, se o cadastro falhou, ou o antigo, se deu certo.
      const unused = error ? uploaded : photo !== undefined ? b.photoUrl?.split('/').pop() : undefined
      if (unused) await bucket.remove([unused])
      if (error) fail(error)
    },

    async saveHours(hours) {
      unwrap(
        await client
          .from('business_hours')
          .upsert(hours.map((h) => ({ weekday: h.weekday, open_min: h.open, close_min: h.close }))),
      )
    },
  }
}

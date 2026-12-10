/** Dia no fuso da barbearia, no formato AAAA-MM-DD. */
export type DateKey = string
/** Minutos desde a meia-noite, no fuso da barbearia. */
export type Minutes = number
/** 0 = domingo … 6 = sábado. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Service {
  id: string
  name: string
  description: string
  priceCents: number
  durationMin: number
  active: boolean
}

export interface Barber {
  id: string
  name: string
  specialty: string
  /** Apresentação curta, mostrada na seção Equipe. */
  bio: string
  photoUrl: string | null
  workDays: Weekday[]
  active: boolean
}

export interface OpeningHours {
  weekday: Weekday
  /** `null` quando a barbearia não abre no dia. */
  open: Minutes | null
  close: Minutes | null
}

export interface Catalog {
  services: Service[]
  barbers: Barber[]
  hours: OpeningHours[]
}

/** Intervalo ocupado, sem dados do cliente: é o que a página pública pode ler. */
export interface BusyInterval {
  barberId: string
  date: DateKey
  start: Minutes
  end: Minutes
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Appointment extends BusyInterval {
  id: string
  /** Código curto que o cliente informa na barbearia. */
  code: string
  serviceId: string
  /** Nome, barbeiro e preço são copiados: editar o catálogo não muda o histórico. */
  serviceName: string
  barberName: string
  priceCents: number
  cutSlug: string | null
  clientName: string
  clientPhone: string
  status: AppointmentStatus
  createdAt: string
}

export interface BookingRequest {
  serviceId: string
  barberId: string
  date: DateKey
  start: Minutes
  cutSlug: string | null
  clientName: string
  clientPhone: string
}

export interface ShopClock {
  date: DateKey
  minutes: Minutes
}

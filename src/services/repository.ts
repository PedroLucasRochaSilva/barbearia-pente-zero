import type {
  Appointment,
  AppointmentStatus,
  Barber,
  BookingRequest,
  BusyInterval,
  Catalog,
  DateKey,
  OpeningHours,
  Service,
} from '@/domain/types'

/** O horário foi ocupado entre a escolha e o envio, ou ao reabrir um cancelado. */
export class SlotTakenError extends Error {
  constructor() {
    super('Esse horário acabou de ser ocupado. Escolha outro.')
    this.name = 'SlotTakenError'
  }
}

/** Erro com mensagem pronta para mostrar a quem usa o site. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UserFacingError'
  }
}

/** `undefined` mantém a foto atual, `null` remove e um Blob (JPEG) substitui. */
export type PhotoChange = Blob | null | undefined

export interface AdminSession {
  label: string
}

/**
 * Contrato único de dados. As telas só conhecem esta interface; `localRepository` e
 * `supabaseRepository` são intercambiáveis.
 */
export interface Repository {
  mode: 'local' | 'supabase'

  getCatalog(): Promise<Catalog>
  getBusy(from: DateKey, to: DateKey): Promise<BusyInterval[]>
  /** Revalida tudo e falha com `SlotTakenError` se o horário já estiver ocupado. */
  book(request: BookingRequest): Promise<Appointment>

  getSession(): Promise<AdminSession | null>
  signIn(email: string, password: string): Promise<AdminSession>
  signOut(): Promise<void>

  listAppointments(): Promise<Appointment[]>
  setStatus(id: string, status: AppointmentStatus): Promise<void>
  saveService(service: Service): Promise<void>
  saveBarber(barber: Barber, photo?: PhotoChange): Promise<void>
  /** Grava o horário de funcionamento dos 7 dias de uma vez. */
  saveHours(hours: OpeningHours[]): Promise<void>
}

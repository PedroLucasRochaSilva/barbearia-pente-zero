import { createLocalRepository, type LocalRepository } from './localRepository'
import type { Repository } from './repository'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const isDemoData = !(url && key)

let instance: Promise<Repository> | undefined

/** Com as variáveis do Supabase, usa o banco; sem elas, o modo demonstração. */
export function getRepository(): Promise<Repository> {
  instance ??= isDemoData
    ? Promise.resolve(createLocalRepository({ storage: localStorage, session: sessionStorage }))
    : import('./supabaseRepository').then((m) => m.createSupabaseRepository(url!, key!))
  return instance
}

export const isLocal = (repo: Repository): repo is LocalRepository => repo.mode === 'local'

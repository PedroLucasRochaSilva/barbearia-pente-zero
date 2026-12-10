import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { openingHours } from '@/config/business'
import { seedBarbers, seedServices } from '@/data/seed'
import { addDays, shopClock, weekdayOf } from '@/domain/time'

// Roda a migração num Postgres real (PGlite), com o mínimo do que o Supabase já traz pronto.
const ADMIN = '00000000-0000-0000-0000-000000000001'
let db: PGlite

beforeAll(async () => {
  db = await PGlite.create({ extensions: { btree_gist } })
  await db.exec(`
    create role anon; create role authenticated;
    create schema extensions; create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text);
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, extensions, storage to anon, authenticated;
    grant all on storage.objects to anon, authenticated;
  `)
  for (const file of readdirSync('supabase/migrations').sort()) {
    await db.exec(readFileSync(`supabase/migrations/${file}`, 'utf8'))
  }
  await db.exec(readFileSync('supabase/seed.sql', 'utf8'))
  await db.exec(`insert into auth.users values ('${ADMIN}', 'a@example.com'); insert into public.admins values ('${ADMIN}')`)
})
afterAll(() => db.close())

async function as<T>(role: 'anon' | 'authenticated', uid: string, run: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${role}; select set_config('request.uid', '${uid}', false)`)
  try {
    return await run()
  } finally {
    await db.exec(`reset role; select set_config('request.uid', '', false)`)
  }
}

// Próxima quinta, sempre no futuro e dentro da janela de agendamento.
let day = addDays(shopClock('America/Recife').date, 1)
while (weekdayOf(day) !== 4) day = addDays(day, 1)

const book = (start: number, over: { service?: string; phone?: string; date?: string } = {}) =>
  as('anon', '', () =>
    db.query<{ id: string; end_min: number; price_cents: number }>(
      'select * from public.book_appointment($1, $2, $3, $4, $5, $6)',
      [over.service ?? 'corte-barba', 'davi', over.date ?? day, start, 'Ana Teste', over.phone ?? '81912345678'],
    ),
  )

describe('migração do Supabase', () => {
  it('o seed do banco é igual ao do site', async () => {
    const services = await db.query<Record<string, unknown>>('select * from public.services order by created_at')
    expect(services.rows.map((r) => [r.id, r.name, r.description, r.price_cents, r.duration_min])).toEqual(
      seedServices.map((s) => [s.id, s.name, s.description, s.priceCents, s.durationMin]),
    )
    const barbers = await db.query<Record<string, unknown>>('select * from public.barbers order by created_at')
    expect(barbers.rows.map((r) => [r.id, r.name, r.specialty, r.bio, r.photo_url, r.work_days])).toEqual(
      seedBarbers.map((b) => [b.id, b.name, b.specialty, b.bio, b.photoUrl, b.workDays]),
    )
    const hours = await db.query<Record<string, unknown>>('select * from public.business_hours order by weekday')
    expect(hours.rows.map((r) => [r.weekday, r.open_min, r.close_min])).toEqual(
      openingHours.map((h) => [h.weekday, h.open, h.close]),
    )
  })

  it('visitante agenda; sobreposição é recusada pelo banco; cancelar libera', async () => {
    const { rows } = await book(600)
    expect(rows[0]).toMatchObject({ end_min: 675, price_cents: 7500 })
    await expect(book(630, { service: 'barba' })).rejects.toMatchObject({ code: '23P01' })
    await as('authenticated', ADMIN, () =>
      db.query(`update public.appointments set status = 'cancelled' where id = $1`, [rows[0]!.id]),
    )
    await expect(book(630, { service: 'barba' })).resolves.toBeTruthy()
  })

  it('recusa horário fora do expediente, passado, quebrado e telefone inválido', async () => {
    await expect(book(300)).rejects.toMatchObject({ code: 'PZ001' })
    await expect(book(1170)).rejects.toMatchObject({ code: 'PZ001' })
    await expect(book(907)).rejects.toMatchObject({ code: 'PZ001' })
    await expect(book(900, { date: '2020-01-02' })).rejects.toMatchObject({ code: 'PZ001' })
    await expect(book(900, { date: addDays(day, 70) })).rejects.toMatchObject({ code: 'PZ001' })
    await expect(book(900, { phone: '123' })).rejects.toMatchObject({ code: 'PZ001' })
  })

  it('visitante vê horários ocupados, mas nunca os dados dos clientes', async () => {
    const busy = await as('anon', '', () => db.query('select * from public.busy_slots($1, $2)', [day, day]))
    expect(Object.keys(busy.rows[0] as object).sort()).toEqual(['barber_id', 'day', 'end_min', 'start_min'])
    await expect(as('anon', '', () => db.query('select * from public.appointments'))).rejects.toThrow(/permission denied/)
    await expect(as('anon', '', () => db.query(`update public.services set price_cents = 1`))).rejects.toThrow(/permission denied/)
  })

  it('só o admin envia e apaga fotos da equipe, e só no bucket dela', async () => {
    const other = '00000000-0000-0000-0000-000000000002'
    const send = (bucket = 'equipe') => db.query(`insert into storage.objects (bucket_id, name) values ($1, 'a.jpg')`, [bucket])
    const erase = () => db.query(`delete from storage.objects where name = 'a.jpg' returning id`)
    await db.exec(`insert into storage.buckets (id) values ('outro')`)
    await expect(as('anon', '', send)).rejects.toThrow(/row-level security/)
    await expect(as('authenticated', other, send)).rejects.toThrow(/row-level security/)
    await expect(as('authenticated', ADMIN, () => send('outro'))).rejects.toThrow(/row-level security/)
    await as('authenticated', ADMIN, send)
    expect((await as('authenticated', other, erase)).rows).toHaveLength(0)
    expect((await as('authenticated', ADMIN, erase)).rows).toHaveLength(1)
  })

  it('conta comum não lê a agenda nem muda preço; admin sim', async () => {
    const other = '00000000-0000-0000-0000-000000000002'
    const read = () => db.query('select * from public.appointments')
    const raise = () => db.query(`update public.services set price_cents = 5500 where id = 'corte-masculino' returning id`)
    expect((await as('authenticated', other, read)).rows).toHaveLength(0)
    expect((await as('authenticated', other, raise)).rows).toHaveLength(0)
    expect((await as('authenticated', ADMIN, read)).rows.length).toBeGreaterThan(0)
    expect((await as('authenticated', ADMIN, raise)).rows).toHaveLength(1)
  })
})

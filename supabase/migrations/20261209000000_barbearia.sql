-- Esquema da barbearia: catálogo, agenda sem conflitos e acesso por papel.
-- Horas são minutos desde a meia-noite, no fuso da barbearia.

create extension if not exists btree_gist with schema extensions;

-- Tabelas ------------------------------------------------------------------

create table public.services (
  id text primary key default gen_random_uuid()::text,
  name text not null check (char_length(name) between 2 and 80),
  description text not null default '' check (char_length(description) <= 200),
  price_cents integer not null check (price_cents >= 0),
  duration_min integer not null check (duration_min between 15 and 480),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.barbers (
  id text primary key default gen_random_uuid()::text,
  name text not null check (char_length(name) between 2 and 80),
  specialty text not null default '' check (char_length(specialty) <= 120),
  -- 0 = domingo … 6 = sábado
  work_days smallint[] not null default '{2,3,4,5,6}' check (work_days <@ '{0,1,2,3,4,5,6}'::smallint[]),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.business_hours (
  weekday smallint primary key check (weekday between 0 and 6),
  open_min integer,
  close_min integer,
  check (
    (open_min is null and close_min is null)
    or (open_min >= 0 and open_min < close_min and close_min <= 1440)
  )
);

create table public.shop_settings (
  id boolean primary key default true check (id),
  time_zone text not null default 'America/Recife',
  slot_step_min integer not null default 30 check (slot_step_min > 0),
  min_lead_min integer not null default 30 check (min_lead_min >= 0),
  booking_window_days integer not null default 30 check (booking_window_days > 0)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  service_id text not null references public.services (id),
  service_name text not null,
  barber_id text not null references public.barbers (id),
  barber_name text not null,
  price_cents integer not null,
  day date not null,
  start_min integer not null,
  end_min integer not null check (end_min > start_min),
  cut_slug text check (char_length(cut_slug) <= 60),
  client_name text not null check (char_length(client_name) between 2 and 80),
  client_phone text not null check (client_phone ~ '^[1-9][1-9](9[0-9]{8}|[2-5][0-9]{7})$'),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  -- O banco recusa dois atendimentos sobrepostos do mesmo barbeiro, mesmo com pedidos simultâneos.
  constraint appointments_no_overlap exclude using gist (
    barber_id with =,
    day with =,
    int4range(start_min, end_min) with &&
  ) where (status <> 'cancelled')
);

create index appointments_day_idx on public.appointments (day, start_min);
create index appointments_service_idx on public.appointments (service_id);

-- Quem pode usar o painel. Inclua pessoas pelo SQL Editor:
--   insert into public.admins select id from auth.users where email = '…';
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Funções --------------------------------------------------------------------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- Horários ocupados, sem nenhum dado de cliente.
create function public.busy_slots(p_from date, p_to date)
returns table (barber_id text, day date, start_min integer, end_min integer)
language sql stable security definer set search_path = ''
as $$
  select a.barber_id, a.day, a.start_min, a.end_min
  from public.appointments a
  where a.status <> 'cancelled'
    and a.day between p_from and least(p_to, p_from + 62);
$$;

-- Única forma de criar um agendamento pelo site. Preço e duração vêm do catálogo.
create function public.book_appointment(
  p_service_id text,
  p_barber_id text,
  p_day date,
  p_start_min integer,
  p_client_name text,
  p_client_phone text,
  p_cut_slug text default null
) returns public.appointments
language plpgsql security definer set search_path = ''
as $$
declare
  v_service public.services;
  v_barber public.barbers;
  v_hours public.business_hours;
  v_settings public.shop_settings;
  v_now timestamp;
  v_result public.appointments;
begin
  select * into v_service from public.services where id = p_service_id and active;
  select * into v_barber from public.barbers where id = p_barber_id and active;
  if v_service.id is null or v_barber.id is null then
    raise exception 'Esse serviço ou barbeiro não está mais disponível.' using errcode = 'PZ001';
  end if;

  if char_length(trim(coalesce(p_client_name, ''))) not between 2 and 80 then
    raise exception 'Informe seu nome, com pelo menos 2 letras.' using errcode = 'PZ001';
  end if;
  if coalesce(p_client_phone, '') !~ '^[1-9][1-9](9[0-9]{8}|[2-5][0-9]{7})$' then
    raise exception 'Confira o telefone: DDD e número.' using errcode = 'PZ001';
  end if;

  select * into strict v_settings from public.shop_settings;
  select * into v_hours from public.business_hours where weekday = extract(dow from p_day);
  v_now := now() at time zone v_settings.time_zone;

  if p_day is null or p_start_min is null
    or v_hours.open_min is null
    or not (extract(dow from p_day)::smallint = any (v_barber.work_days))
    or p_start_min < v_hours.open_min
    or p_start_min + v_service.duration_min > v_hours.close_min
    or (p_start_min - v_hours.open_min) % v_settings.slot_step_min <> 0
    or p_day + make_interval(mins => p_start_min) < date_trunc('minute', v_now) + make_interval(mins => v_settings.min_lead_min)
    or p_day > v_now::date + v_settings.booking_window_days
  then
    raise exception 'Esse horário não está mais aberto para agendamento. Escolha outro.' using errcode = 'PZ001';
  end if;

  insert into public.appointments (
    service_id, service_name, barber_id, barber_name, price_cents,
    day, start_min, end_min, cut_slug, client_name, client_phone
  ) values (
    v_service.id, v_service.name, v_barber.id, v_barber.name, v_service.price_cents,
    p_day, p_start_min, p_start_min + v_service.duration_min, p_cut_slug, trim(p_client_name), p_client_phone
  )
  returning * into v_result;

  return v_result;
end;
$$;

-- Acesso -----------------------------------------------------------------------

alter table public.services enable row level security;
alter table public.barbers enable row level security;
alter table public.business_hours enable row level security;
alter table public.shop_settings enable row level security;
alter table public.appointments enable row level security;
alter table public.admins enable row level security;

revoke all on public.services, public.barbers, public.business_hours,
  public.shop_settings, public.appointments, public.admins from anon, authenticated;

grant select on public.services, public.barbers, public.business_hours to anon, authenticated;
grant insert, update on public.services, public.barbers, public.business_hours to authenticated;
grant select on public.appointments to authenticated;
grant update (status) on public.appointments to authenticated;

create policy "catálogo é público" on public.services for select using (true);
create policy "admin cria serviços" on public.services for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita serviços" on public.services for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "barbeiros são públicos" on public.barbers for select using (true);
create policy "admin cria barbeiros" on public.barbers for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita barbeiros" on public.barbers for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "horário é público" on public.business_hours for select using (true);
create policy "admin cria horário" on public.business_hours for insert to authenticated with check ((select public.is_admin()));
create policy "admin edita horário" on public.business_hours for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin vê agendamentos" on public.appointments for select to authenticated using ((select public.is_admin()));
create policy "admin muda status" on public.appointments for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke execute on function public.is_admin(), public.busy_slots(date, date),
  public.book_appointment(text, text, date, integer, text, text, text) from public;
grant execute on function public.is_admin(), public.busy_slots(date, date),
  public.book_appointment(text, text, date, integer, text, text, text) to anon, authenticated;

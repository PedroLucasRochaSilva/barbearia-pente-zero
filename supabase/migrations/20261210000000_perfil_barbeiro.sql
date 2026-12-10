-- Apresentação e foto de cada barbeiro, editadas pelo painel.

alter table public.barbers
  add column bio text not null default '' check (char_length(bio) <= 240),
  add column photo_url text check (photo_url ~ '^https?://' and char_length(photo_url) <= 500);

-- Bucket público: a foto aparece no site. Só o painel envia, e sempre em JPEG já reduzido.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('equipe', 'equipe', true, 1048576, '{image/jpeg}');

-- Abrir a foto pelo endereço público não passa por estas regras. Apagar exige select e delete.
create policy "admin lista fotos da equipe" on storage.objects for select to authenticated
  using (bucket_id = 'equipe' and (select public.is_admin()));
create policy "admin envia fotos da equipe" on storage.objects for insert to authenticated
  with check (bucket_id = 'equipe' and (select public.is_admin()));
create policy "admin apaga fotos da equipe" on storage.objects for delete to authenticated
  using (bucket_id = 'equipe' and (select public.is_admin()));

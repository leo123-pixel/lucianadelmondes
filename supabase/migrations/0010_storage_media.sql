-- Bucket público de mídia do blog (DATA-MODEL.md, "media"). Leitura pública; só o admin
-- envia, troca ou apaga. As fotos da vitrine continuam em public/ até o E9 (AD-028).

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

create policy "todos leem a mídia" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

create policy "admin envia mídia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy "admin troca mídia" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

create policy "admin apaga mídia" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

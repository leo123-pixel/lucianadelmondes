-- Equipe no catálogo e nos leads (DATA-MODEL.md, "Matriz RLS"; AD-016, AD-027).
-- O E3 deixou as tabelas fechadas para authenticated. Aqui a recepção ganha leitura do
-- catálogo e leitura e edição dos leads; o admin ganha tudo. O anônimo segue igual.

grant select, insert, update, delete on
  public.hearing_aid_models, public.hearing_aid_media, public.apps_accessories,
  public.model_apps, public.leads
  to authenticated;

-- Catálogo: a equipe lê tudo, inclusive o inativo; só o admin escreve (AD-016).
create policy "equipe lê modelos" on public.hearing_aid_models
  for select to authenticated using ((select public.is_staff()));
create policy "admin escreve modelos" on public.hearing_aid_models
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "equipe lê fotos de modelos" on public.hearing_aid_media
  for select to authenticated using ((select public.is_staff()));
create policy "admin escreve fotos de modelos" on public.hearing_aid_media
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "equipe lê apps" on public.apps_accessories
  for select to authenticated using ((select public.is_staff()));
create policy "admin escreve apps" on public.apps_accessories
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "equipe lê compatibilidade" on public.model_apps
  for select to authenticated using ((select public.is_staff()));
create policy "admin escreve compatibilidade" on public.model_apps
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Leads: a equipe lê e altera (status, notas); só o admin insere e apaga.
-- O formulário público continua gravando pelo service role (AD-027).
create policy "equipe lê leads" on public.leads
  for select to authenticated using ((select public.is_staff()));
create policy "equipe altera leads" on public.leads
  for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "admin cadastra leads" on public.leads
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin apaga leads" on public.leads
  for delete to authenticated using ((select public.is_admin()));

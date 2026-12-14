begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a2', 'admin2@teste.local'),
  ('00000000-0000-0000-0000-0000000000b2', 'recepcao2@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a2', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b2', 'Recepção', 'recepcao');

-- C7 (DB-02 AC1): só uma linha.
select throws_ok(
  $$ insert into public.settings (id) values (2) $$,
  '23514',
  null,
  'a second settings row is rejected'
);

-- C8 (DB-02 AC2): a linha traz os dados de src/content/site.ts e os padrões da agenda (Q34).
select ok(
  (select
     clinic_name = 'Plenitude Centro Auditivo'
     and cnpj = '66.299.768/0001-16'
     and responsible_name = 'Luciana Delmondes'
     and responsible_title = 'Fonoaudióloga'
     and crfa is null and show_crfa = false and show_specialist_title = false
     and phone_mobile = '(67) 99127-2015'
     and phone_landline = '(67) 3301-9858'
     and whatsapp = '5567991272015'
     and email = 'contato@plenitudecentroauditivo.com.br'
     and notification_email = 'contato@plenitudecentroauditivo.com.br'
     and address_street = 'Rua da Paz' and address_number = '468'
     and address_district = 'Jardim dos Estados' and address_city = 'Campo Grande'
     and address_state = 'MS' and address_zip = '79020-250'
     and opening_hours = '[]'::jsonb
     and instagram = 'lucianacdelmondes'
     and tagline = 'Ouça a vida em plenitude.'
     and booking_min_notice_hours = 12
     and reschedule_deadline_hours = 24
     and slot_step_minutes = 30
   from public.settings)
  and (select count(*) from public.settings) = 1,
  'settings row has the site data and the agenda defaults'
);

-- C9 (DB-02 AC3): o anônimo lê a view, e o CRFa só sai com show_crfa.
update public.settings set crfa = '6-1234';
set local role anon;
select set_config('teste.crfa_desligado', coalesce((select crfa from public.public_settings), 'null'), true);
select set_config('teste.cnpj_anon', (select cnpj from public.public_settings), true);
reset role;
update public.settings set show_crfa = true;
set local role anon;
select set_config('teste.crfa_ligado', coalesce((select crfa from public.public_settings), 'null'), true);
reset role;
select ok(
  current_setting('teste.crfa_desligado') = 'null'
  and current_setting('teste.crfa_ligado') = '6-1234'
  and current_setting('teste.cnpj_anon') = '66.299.768/0001-16'
  and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'public_settings'
      and column_name in ('notification_email', 'booking_min_notice_hours',
                          'reschedule_deadline_hours', 'slot_step_minutes')
  ),
  'anon reads public_settings with crfa only when show_crfa'
);

-- C10 (DB-02 AC4): o anônimo não lê a tabela.
set local role anon;
select throws_ok($$ select * from public.settings $$, '42501', null, 'anon cannot read settings');
reset role;

-- C11 (DB-02 AC5): recepção lê e não altera.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}',
  true
);
select set_config('teste.tel_recepcao', (select phone_mobile from public.settings), true);
update public.settings set phone_mobile = '(67) 90000-0000';
reset role;
select ok(
  current_setting('teste.tel_recepcao') = '(67) 99127-2015'
  and (select phone_mobile from public.settings) = '(67) 99127-2015',
  'recepcao reads settings and cannot update it'
);

-- Admin altera (matriz: admin LU).
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}',
  true
);
update public.settings set tagline = 'Teste do admin.';
reset role;
select is((select tagline from public.settings), 'Teste do admin.', 'admin updates settings');

select * from finish();
rollback;

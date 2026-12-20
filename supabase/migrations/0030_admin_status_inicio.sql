-- E8, achado 1 do Verifier: "realizado" e "faltou" só depois do início (AL-02 AC 2) também
-- quando o mesmo UPDATE muda starts_at. Antes só o novo início era olhado, e trazer o início
-- para o passado liberava a mudança. Agora basta um dos dois (antigo ou novo) estar no futuro
-- para recusar. Igual à 0028 no resto.
create or replace function public.appointments_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('authenticated', 'anon') or new.status = old.status then
    return new;
  end if;

  if not (
    (old.status = 'pendente' and new.status in ('confirmado', 'cancelado'))
    or (old.status = 'confirmado' and new.status in ('realizado', 'faltou', 'cancelado'))
    or (old.status = 'realizado' and new.status = 'faltou')
    or (old.status = 'faltou' and new.status = 'realizado')
  ) then
    raise exception 'mudança de status não permitida: % → %', old.status, new.status
      using errcode = 'check_violation';
  end if;

  if new.status in ('realizado', 'faltou')
     and (old.starts_at > now() or new.starts_at > now()) then
    raise exception 'realizado e faltou só depois do início'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

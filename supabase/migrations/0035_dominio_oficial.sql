-- O domínio da clínica é centroauditivoplenitude.com.br; a 0008 gravou o nome trocado, que
-- não existe no DNS (E14b). Só o valor antigo exato muda: um e-mail ajustado à mão fica.
alter table public.settings
  alter column email set default 'contato@centroauditivoplenitude.com.br',
  alter column notification_email set default 'contato@centroauditivoplenitude.com.br';

update public.settings
   set email = 'contato@centroauditivoplenitude.com.br'
 where email = 'contato@plenitudecentroauditivo.com.br';

update public.settings
   set notification_email = 'contato@centroauditivoplenitude.com.br'
 where notification_email = 'contato@plenitudecentroauditivo.com.br';

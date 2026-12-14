-- Texto obrigatório não pode ser feito só de espaço em branco (achado 4 do Verificador
-- do E4). btrim e trim tiram só o espaço comum: tab, quebra de linha e espaço não
-- separável passavam. A classe [^[:space:]\u00a0] exige ao menos um caractere visível.

alter table public.media drop constraint media_alt_check;
alter table public.media add constraint media_alt_check
  check (alt ~ '[^[:space:]\u00a0]');

alter table public.hearing_aid_media drop constraint hearing_aid_media_alt_check;
alter table public.hearing_aid_media add constraint hearing_aid_media_alt_check
  check (alt ~ '[^[:space:]\u00a0]');

alter table public.apps_accessories drop constraint apps_accessories_check;
alter table public.apps_accessories add constraint apps_accessories_image_alt_check
  check (image_path is null or coalesce(image_alt, '') ~ '[^[:space:]\u00a0]');

alter table public.testimonials drop constraint testimonials_first_name_check;
alter table public.testimonials add constraint testimonials_first_name_check
  check (first_name ~ '[^[:space:]\u00a0]');

alter table public.testimonials drop constraint testimonials_text_check;
alter table public.testimonials add constraint testimonials_text_check
  check (text ~ '[^[:space:]\u00a0]');

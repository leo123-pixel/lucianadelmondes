-- Extensões base.
-- btree_gist: permite a exclusion constraint que impede dois agendamentos no mesmo horário (AD-005).
create extension if not exists btree_gist with schema extensions;

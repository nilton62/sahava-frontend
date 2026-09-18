-- migracion: distinguir contexto para protect_user_roles.
-- auth.uid() es null en 3 casos: SQL/mantenimiento, service_role y peticiones anonimas.
-- Solo los dos primeros pueden gestionar roles; el navegador (anon/authenticated) siempre exige ser el superadmin.

create or replace function public.protect_user_roles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_superadmin_id uuid;
  v_touches_privileged boolean;
  v_sets_admin boolean;
  v_claims jsonb;
  v_role text;
begin
  select id into v_superadmin_id
  from auth.users
  where lower(email) = 'perusahava@gmail.com'
  limit 1;

  v_touches_privileged :=
    (new.role is not null and new.role in ('admin', 'staff'))
    or (old.role is not null and old.role in ('admin', 'staff'));

  if v_touches_privileged then
    v_claims := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
    v_role := case when v_claims is null then null else v_claims ->> 'role' end;

    -- contexto sin JWT (SQL directo: migrations, mantenimiento): permitido
    -- service_role (Edge Functions / herramientas de plataforma): permitido
    if v_claims is null or v_role = 'service_role' then
      null;
    elsif auth.uid() is null then
      -- peticion anonima del navegador: jamas gestiona roles
      raise exception 'SOLO_SUPERADMIN_GESTIONA_ROLES';
    elsif v_superadmin_id is null or auth.uid() is distinct from v_superadmin_id then
      -- usuario autenticado que no es el superadmin
      raise exception 'SOLO_SUPERADMIN_GESTIONA_ROLES';
    end if;

    -- el rol 'admin' solo puede recaer en la cuenta del superadmin (en cualquier contexto)
    v_sets_admin := new.role is not null and new.role = 'admin';
    if v_sets_admin and (v_superadmin_id is null or new.user_id is distinct from v_superadmin_id) then
      raise exception 'ADMIN_SINGLETON';
    end if;
  end if;

  return coalesce(new, old);
end;
$$;
-- migracion: superadmin unico. Solo perusahava@gmail.com puede tener rol 'admin'.
-- Cierra dos vias de escalada:
--   1) ningun otro usuario (ni siquiera un admin comprometido) puede crear/demotar roles con privilegios 'admin'/'staff'
--   2) profiles.email es inmutable y refleja auth.users (evita suplantacion via cambio de email)

-- 2) profiles.email inmutable
create or replace function public.protect_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_auth_email text;
begin
  select email into v_auth_email from auth.users where id = new.id;
  if new.email is distinct from v_auth_email then
    raise exception 'EMAIL_DEL_PERFIL_ES_INMUTABLE';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_email on public.profiles;
create trigger profiles_protect_email
  before insert or update on public.profiles
  for each row execute function public.protect_profile_email();

-- 1) roles con privilegios solo gestionables por el superadmin (o service_role)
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
begin
  select id into v_superadmin_id
  from auth.users
  where lower(email) = 'perusahava@gmail.com'
  limit 1;

  v_touches_privileged :=
    (new.role is not null and new.role in ('admin', 'staff'))
    or (old.role is not null and old.role in ('admin', 'staff'));

  if v_touches_privileged then
    -- solo el superadmin (o service_role) puede tocar roles con privilegios
    if auth.uid() is not null
       and (v_superadmin_id is null or auth.uid() is distinct from v_superadmin_id) then
      raise exception 'SOLO_SUPERADMIN_GESTIONA_ROLES';
    end if;

    -- el rol 'admin' solo puede existir en la cuenta del superadmin
    v_sets_admin := new.role is not null and new.role = 'admin';
    if v_sets_admin and (v_superadmin_id is null or new.user_id is distinct from v_superadmin_id) then
      raise exception 'ADMIN_SINGLETON';
    end if;
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists user_roles_protect_admin on public.user_roles;
create trigger user_roles_protect_admin
  before insert or update or delete on public.user_roles
  for each row execute function public.protect_user_roles();

-- aplicar el estado deseado (idempotente):
-- 1) el administrador unico queda asegurado (si falta la cuenta, no se fuerza nada de la DB)
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = 'perusahava@gmail.com'
on conflict (user_id, role) do nothing;

-- 2) cualquier otro 'admin' que exista se elimina (service_role: permitido por el trigger)
delete from public.user_roles
where role = 'admin'
  and user_id <> (select id from auth.users where lower(email) = 'perusahava@gmail.com');
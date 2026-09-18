-- migracion: el superadmin no posee cuenta de cliente.
-- La autoridad sigue en DB; la UI redirige admin fuera de /cuenta (08-admin/03-superadmin-access-plan.md).

-- 1) futuro: al crear un usuario con el email del superadmin nunca se asigna rol customer.
--    (antes handle_new_user creaba si o si customer)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    nullif(coalesce(new.raw_user_meta_data ->> 'full_name', ''), ''),
    new.raw_user_meta_data ->> 'phone'
  );

  if lower(new.email) = 'perusahava@gmail.com' then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict do nothing;
  else
    insert into public.user_roles (user_id, role)
    values (new.id, 'customer')
    on conflict do nothing;
  end if;
  return new;
end;
$$;

-- 2) presente: quitar el eventual rol customer del superadmin (idempotente)
delete from public.user_roles ur
using auth.users u
where ur.user_id = u.id
  and lower(u.email) = 'perusahava@gmail.com'
  and ur.role = 'customer';
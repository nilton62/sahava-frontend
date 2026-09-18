-- migracion: corrige audit_catalog() para tablas de catalogo sin columnas comunes
-- (bug: el trigger referenciaba name/slug/sku/active en tablas que no las tienen,
--  abortando toda mutacion en product_prices, product_images e inventory, y los DELETE).

create or replace function public.audit_catalog()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text;
  v_meta jsonb := '{}'::jsonb;
  v_entity text := tg_argv[0];
  v_label text;
  v_id uuid;
begin
  if tg_op = 'INSERT' then
    v_label := coalesce(
      to_jsonb(new) ->> 'name',
      to_jsonb(new) ->> 'slug',
      to_jsonb(new) ->> 'sku'
    );
    v_meta := jsonb_build_object('label', v_label, 'active', to_jsonb(new) ->> 'active');
    v_action := v_entity || '.created';
    v_id := new.id;
  elsif tg_op = 'UPDATE' then
    v_label := coalesce(
      to_jsonb(new) ->> 'name',
      to_jsonb(new) ->> 'slug',
      to_jsonb(new) ->> 'sku'
    );
    v_meta := jsonb_build_object(
      'label', v_label,
      'active_from', to_jsonb(old) ->> 'active',
      'active_to', to_jsonb(new) ->> 'active'
    );
    v_action := v_entity || '.updated';
    v_id := new.id;
  else
    v_label := coalesce(
      to_jsonb(old) ->> 'name',
      to_jsonb(old) ->> 'slug',
      to_jsonb(old) ->> 'sku'
    );
    v_meta := jsonb_build_object('label', v_label);
    v_action := v_entity || '.deleted';
    v_id := old.id;
  end if;

  insert into public.audit_logs (user_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), v_action, v_entity, v_id, v_meta);

  if tg_op = 'DELETE' then
    return old;
  else
    return new;
  end if;
end;
$$;

create or replace function app_private.catalog_patch(entity text, patch jsonb, creating boolean) returns jsonb
language plpgsql immutable set search_path='' as $$
declare allowed text[]; required text[]; entry record; result jsonb:='{}'; typ text;
begin
  case entity
    when 'category' then allowed:=array['slug','name','sort_order','active']; required:=array['slug','name'];
    when 'catalog_item' then allowed:=array['category_id','slug','name','kind','portion_label','inclusions','description','image_path','online_enabled','publication_status','availability','sort_order','content_verified']; required:=array['category_id','slug','name','kind'];
    when 'catalog_price' then allowed:=array['price_cents','verified']; required:=array['item_id','mode','price_cents'];
    when 'promotion' then allowed:=array['enabled','starts_at','ends_at','weekdays','previous_price_cents','comparison_verified']; required:=array[]::text[];
    when 'option_group' then allowed:=array['name','min_choices','max_choices','active','verified','sort_order']; required:=array['item_id','name'];
    when 'option_choice' then allowed:=array['label','extra_price_cents','available','verified','sort_order']; required:=array['group_id','label'];
    else raise exception using errcode='P0001',message='VALIDATION_ERROR';
  end case;
  if patch is null or jsonb_typeof(patch)<>'object' or patch='{}'::jsonb or octet_length(patch::text)>16384 then
    raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
  if creating and not patch ?& required then raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
  for entry in select key,value from jsonb_each(patch) loop
    if not (entry.key=any(allowed) or (creating and entry.key=any(required))) then
      raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
    typ:=jsonb_typeof(entry.value);
    if entry.key in ('active','online_enabled','content_verified','verified','enabled','comparison_verified','available') then
      if typ<>'boolean' then raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
    elsif entry.key in ('sort_order','min_choices','max_choices','price_cents','extra_price_cents','previous_price_cents') then
      if not (entry.key='previous_price_cents' and typ='null') and (typ<>'number' or entry.value::text !~ '^[0-9]+$' or (entry.value::text)::numeric>2147483647) then
        raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
    elsif entry.key in ('inclusions','weekdays') then
      if not (entry.key='weekdays' and typ='null') and typ<>'array' then raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
      if entry.key='inclusions' and exists(select 1 from jsonb_array_elements(entry.value) value where jsonb_typeof(value)<>'string' or value#>>'{}'<>btrim(value#>>'{}')) then
        raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
      if entry.key='weekdays' and typ='array' and exists(select 1 from jsonb_array_elements(entry.value) value where jsonb_typeof(value)<>'number' or value::text !~ '^[1-7]$') then
        raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
    else
      if not (entry.key in ('portion_label','description','image_path','starts_at','ends_at') and typ='null') and typ<>'string' then
        raise exception using errcode='P0001',message='VALIDATION_ERROR'; end if;
      if typ='string' then entry.value:=to_jsonb(btrim(entry.value#>>'{}')); end if;
    end if;
    result:=result||jsonb_build_object(entry.key,entry.value);
  end loop;
  return result;
end $$;

-- Las ediciones en lote usan un recibo de grupo y conservan una auditoría por fila.
create or replace function public.update_catalog_item(p_item_id uuid,p_expected_revision integer,p_patch jsonb,p_operation_id uuid)
returns jsonb language plpgsql security definer set search_path='' set statement_timeout='8s' set lock_timeout='2s' as $$
declare
  actor app_private.staff_accounts;
  changes jsonb:=p_patch->'web_changes';
  entry jsonb;
  current_item public.catalog_items;
  price public.catalog_prices;
  replay jsonb;
  fingerprint text;
  rev integer;
begin
  actor:=app_private.require_staff('manager');
  if changes is null then
    if p_patch ? 'category_id' then
      perform 1 from public.business_settings where id=1 for update;
      if not exists(select 1 from public.categories where id::text=p_patch->>'category_id' and active and deleted_at is null) then
        raise exception 'VALIDATION_ERROR';
      end if;
    end if;
    return app_private.mutate_catalog('catalog_item',p_item_id,p_expected_revision,p_patch,p_operation_id);
  end if;
  if jsonb_typeof(changes)<>'array' or p_patch-'web_changes'<>'{}'::jsonb or jsonb_array_length(changes) not between 1 and 100
    or changes->0->>'id' is distinct from p_item_id::text or changes->0->>'revision' is distinct from p_expected_revision::text
    or (select count(distinct v->>'id') from jsonb_array_elements(changes) v)<>jsonb_array_length(changes) then
    raise exception 'VALIDATION_ERROR';
  end if;
  fingerprint:=app_private.operation_hash(p_patch);
  replay:=app_private.operation_replay('update_catalog_item',fingerprint,p_operation_id);
  if replay is not null then return replay; end if;
  perform 1 from public.business_settings where id=1 for update;
  for entry in select value from jsonb_array_elements(changes) loop
    if jsonb_typeof(entry)<>'object' or entry-array['id','revision','price_cents','sort_order']<>'{}'::jsonb
      or (entry ? 'price_cents')=(entry ? 'sort_order') or jsonb_typeof(entry->'revision') is distinct from 'number' then
      raise exception 'VALIDATION_ERROR';
    end if;
    select * into current_item from public.catalog_items where id=(entry->>'id')::uuid and deleted_at is null for update;
    if not found or current_item.revision::text is distinct from entry->>'revision' then raise exception 'CONFLICT'; end if;
    if entry ? 'sort_order' then
      perform app_private.mutate_catalog('catalog_item',current_item.id,current_item.revision,jsonb_build_object('sort_order',entry->'sort_order'),gen_random_uuid());
    else
      if current_item.source_ref='C01' then raise exception 'VALIDATION_ERROR'; end if;
      for price in select * from public.catalog_prices where item_id=current_item.id and mode<>'dine_in' and deleted_at is null order by id loop
        perform app_private.mutate_catalog('catalog_price',price.id,price.revision,jsonb_build_object('price_cents',entry->'price_cents','verified',true),gen_random_uuid());
      end loop;
      if not found then
        perform app_private.mutate_catalog('catalog_price',gen_random_uuid(),0,jsonb_build_object('item_id',current_item.id,'mode','delivery','price_cents',entry->'price_cents','verified',true),gen_random_uuid(),true);
      end if;
    end if;
  end loop;
  select revision into rev from public.catalog_items where id=p_item_id;
  return app_private.commit_staff_operation(actor.id,'update_catalog_item',fingerprint,p_operation_id,'catalog_item',p_item_id::text,rev,null);
exception when invalid_text_representation or numeric_value_out_of_range then raise exception 'VALIDATION_ERROR';
end $$;

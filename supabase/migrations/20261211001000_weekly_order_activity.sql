begin;
grant create on schema public to app_owner;
set local role app_owner;

create table app_private.daily_cart_additions (
  day date not null,
  item_id uuid not null references public.catalog_items(id) on delete restrict,
  units bigint not null check (units > 0),
  primary key (day, item_id)
);
create table app_private.daily_whatsapp_attempts (
  day date primary key,
  attempts bigint not null check (attempts > 0)
);
alter table app_private.daily_cart_additions enable row level security;
alter table app_private.daily_whatsapp_attempts enable row level security;
revoke all on app_private.daily_cart_additions, app_private.daily_whatsapp_attempts from public, anon, authenticated, service_role;

create function public.record_order_activity(p_event text, p_item_id uuid default null, p_units integer default null)
returns void
language plpgsql security definer set search_path='' as $$
declare
  today date := (statement_timestamp() at time zone 'America/Lima')::date;
begin
  if p_event = 'whatsapp_attempt' and p_item_id is null and p_units is null then
    insert into app_private.daily_whatsapp_attempts (day, attempts) values (today, 1)
    on conflict (day) do update set attempts = app_private.daily_whatsapp_attempts.attempts + 1;
  elsif p_event = 'cart_add' and p_item_id is not null and p_units between 1 and 20 then
    insert into app_private.daily_cart_additions (day, item_id, units)
    select today, item.id, p_units
    from public.catalog_items item
    join public.categories category on category.id = item.category_id
    where item.id = p_item_id and item.deleted_at is null and item.publication_status = 'published'
      and item.online_enabled and item.availability = 'available' and category.deleted_at is null and category.active
    on conflict (day, item_id) do update set units = app_private.daily_cart_additions.units + excluded.units;
  else
    raise exception using errcode='P0001', message='VALIDATION_ERROR';
  end if;
end $$;

create function public.get_weekly_order_activity() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare today date := (statement_timestamp() at time zone 'America/Lima')::date;
begin
  perform app_private.require_staff('manager');
  return jsonb_build_object(
    'from', today - 6,
    'until', today,
    'whatsappAttempts', (select coalesce(sum(attempts), 0) from app_private.daily_whatsapp_attempts
      where day between today - 6 and today),
    'topItems', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'portion', portion_label, 'units', units)
      order by units desc, name, id), '[]'::jsonb) from (
      select item.id, item.name, item.portion_label, sum(activity.units) units
      from app_private.daily_cart_additions activity join public.catalog_items item on item.id = activity.item_id
      where activity.day between today - 6 and today
      group by item.id
      order by units desc, item.name, item.id
      limit 5
    ) top_items)
  );
end $$;

revoke all on function public.record_order_activity(text, uuid, integer) from public, anon, authenticated, service_role;
revoke all on function public.get_weekly_order_activity() from public, anon, authenticated, service_role;
grant execute on function public.record_order_activity(text, uuid, integer) to service_role;
grant execute on function public.get_weekly_order_activity() to authenticated;

reset role;
revoke create on schema public from app_owner;
commit;

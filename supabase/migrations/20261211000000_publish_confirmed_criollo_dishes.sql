begin;
set local role app_owner;

-- El propietario confirmó la carta provisional y estos precios el 11/12/2026.
update public.catalog_items set portion_label = 'Porción regular'
where source_ref in ('C12', 'C13', 'C14', 'C15', 'C16', 'C17')
  and deleted_at is null and publication_status = 'draft' and portion_label is null;

insert into public.catalog_prices (item_id, mode, price_cents, verified)
select item.id, channel.mode, confirmed.price_cents, true
from (values ('C12', 1500), ('C13', 1500), ('C14', 1400), ('C15', 1600), ('C16', 1500), ('C17', 1200)) confirmed(source_ref, price_cents)
join public.catalog_items item on item.source_ref = confirmed.source_ref
cross join (values ('pickup'), ('delivery')) channel(mode)
where item.deleted_at is null and item.publication_status = 'draft'
on conflict (item_id, mode) do nothing;

update public.catalog_items item
set online_enabled = true, content_verified = true, publication_status = 'published'
from (values ('C12', 1500), ('C13', 1500), ('C14', 1400), ('C15', 1600), ('C16', 1500), ('C17', 1200)) confirmed(source_ref, price_cents)
where item.source_ref = confirmed.source_ref and item.deleted_at is null and item.publication_status = 'draft'
  and 2 = (select count(*) from public.catalog_prices price
    where price.item_id = item.id and price.deleted_at is null and price.verified
      and price.mode in ('pickup', 'delivery') and price.price_cents = confirmed.price_cents);

reset role;
commit;

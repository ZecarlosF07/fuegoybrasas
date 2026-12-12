begin;
select plan(9);
select ok((select location_verified and maps_url not like '%fbclid%' from public.business_settings where id=1),'Ubicación confirmada sin rastreo de Facebook');
select ok((select schedule_confirmed and jsonb_array_length(opening_periods)=7 and not exists(
  select 1 from jsonb_array_elements(opening_periods) period
  where period->>'opensAt' is distinct from '12:00' or period->>'closesAt' is distinct from '23:00'
) from public.business_settings where id=1),'Horario confirmado de 12:00 a 23:00 los siete días');
select ok((select not ordering_enabled and not loyalty_enabled from public.business_settings where id=1),'Preparar lanzamiento no activa funciones');
select is((select count(*)::integer from public.payment_methods where enabled or verified),0,'Estimados de pago no son opciones públicas');
select is(jsonb_array_length(public.read_catalog()->'configuration'->'paymentMethods'),0,'Proyección excluye pagos provisionales');
select ok((select bool_and(inclusions=array['Arroz chaufa','Papas fritas','Ensalada']::text[] and content_verified) from public.catalog_items where source_ref in ('C21','C22','C23','C24')),'Mostritos conservan inclusiones confirmadas');
select ok(not exists(select 1 from public.catalog_items where source_ref in ('C05','C06','C18','C19','C20') and publication_status='published'),'Contenido incompleto sigue en borrador');
select is((select count(*)::integer from public.catalog_items item
  join public.catalog_prices price on price.item_id=item.id
  join (values ('C12', 1500), ('C13', 1500), ('C14', 1400), ('C15', 1600), ('C16', 1500), ('C17', 1200))
    confirmed(source_ref, price_cents) on item.source_ref=confirmed.source_ref
  where item.publication_status='published' and item.online_enabled and item.content_verified
    and price.mode in ('pickup','delivery') and price.verified and price.price_cents=confirmed.price_cents
),12,'Seis criollos publicados con los precios confirmados en ambos canales');
select ok(not exists(select 1 from app_private.loyalty_program_versions where reward_cost_cents is not null),'Carta comercial no confirma costo del premio');
select * from finish();
rollback;

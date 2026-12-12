begin;
select plan(9);
select ok(not has_function_privilege('anon','public.record_order_activity(text,uuid,integer)','execute'),'Anónimo no escribe por RPC');
select ok(not has_function_privilege('authenticated','public.record_order_activity(text,uuid,integer)','execute'),'Cliente autenticado no escribe por RPC');
select ok(has_function_privilege('service_role','public.record_order_activity(text,uuid,integer)','execute'),'El servidor puede registrar el agregado');
select ok(not has_table_privilege('authenticated','app_private.daily_cart_additions','select'),'El agregado diario no es accesible directamente');
select ok(not has_function_privilege('anon','public.get_weekly_order_activity()','execute'),'Anónimo no consulta el resumen');
select throws_ok($$ select public.get_weekly_order_activity() $$,'P0001','AUTH_REQUIRED','El resumen exige identidad del personal');
select throws_ok($$ select public.record_order_activity('cart_add','22222222-2222-4222-8222-000000000012',21) $$,
  'P0001','VALIDATION_ERROR','La base rechaza cantidades fuera de rango');
do $$
begin
  perform public.record_order_activity('cart_add','22222222-2222-4222-8222-000000000012',2);
  perform public.record_order_activity('cart_add','22222222-2222-4222-8222-000000000012',1);
  perform public.record_order_activity('whatsapp_attempt');
end $$;
select is((select units from app_private.daily_cart_additions where item_id='22222222-2222-4222-8222-000000000012'
  and day=(now() at time zone 'America/Lima')::date),3::bigint,'Las unidades se acumulan por plato y día');
select is((select attempts from app_private.daily_whatsapp_attempts where day=(now() at time zone 'America/Lima')::date),
  1::bigint,'El intento de abrir el chat se registra por separado');
select * from finish();
rollback;

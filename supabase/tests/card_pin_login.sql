begin;
select plan(23);

select ok(not has_table_privilege('anon','app_private.card_pin_credentials','select'),'Anon no lee credenciales');
select ok(not has_table_privilege('authenticated','app_private.card_pin_sessions','select'),'Cliente no lee sesiones');
select ok(not has_function_privilege('authenticated','public.login_card_with_pin(text,text,text)','execute'),'Solo el servidor puede verificar PIN');
select ok(has_function_privilege('service_role','public.login_card_with_pin(text,text,text)','execute'),'RPC habilitada al servidor');

update app_private.loyalty_program_versions set status='active' where id='f6000000-0000-4000-8000-000000000001';
update public.business_settings set loyalty_enabled=true where id=1;
select is((public.register_card_with_pin(repeat('a',64),'Comensal sintético','+51998000001','fyb-loyalty-v1',true,repeat('1',64))->>'netStamps')::int,0,'Alta con PIN empieza con cero sellos');
select is(jsonb_typeof(public.register_card_with_pin(repeat('a',64),'Comensal sintético','+51998000001','fyb-loyalty-v1',true,repeat('1',64))),'object','Reintento devuelve la misma tarjeta');
select is(public.open_legacy_card(repeat('a',64)),false,'La sesión PIN no se puede abrir como enlace');
select is(public.login_card_with_pin('+51998000002',repeat('1',64),repeat('b',64)),'invalid','Celular desconocido no autentica');
select is(public.login_card_with_pin('+51998000001',repeat('2',64),repeat('b',64)),'invalid','PIN incorrecto no autentica');
select throws_ok($$select public.get_card_by_key(repeat('b',64))$$,'P0001','AUTH_REQUIRED','El intento fallido no habilita su sesión');
select is(public.login_card_with_pin('+51998000001',repeat('1',64),repeat('b',64)),'ok','Celular y PIN habilitan otra sesión');
select is(public.get_card_by_key(repeat('b',64))->>'cardId',public.get_card_by_key(repeat('a',64))->>'cardId','Ambos dispositivos conservan la tarjeta');
select is(public.close_card_pin_session(repeat('b',64)),true,'Cerrar sesión revoca ese dispositivo');
select throws_ok($$select public.get_card_by_key(repeat('b',64))$$,'P0001','AUTH_REQUIRED','La sesión revocada se rechaza');
do $$ begin for i in 1..5 loop perform public.login_card_with_pin('+51998000001',repeat('2',64),repeat('b',64)); end loop; end $$;
select is(public.login_card_with_pin('+51998000001',repeat('1',64),repeat('b',64)),'limited','Cinco intentos bloquean temporalmente incluso el PIN correcto');
update app_private.card_pin_credentials set attempt_window_until=now()-interval '1 second' where customer_id=(select id from app_private.customers where contact_phone='+51998000001');
select is(public.login_card_with_pin('+51998000001',repeat('1',64),repeat('b',64)),'ok','La sesión vuelve a estar disponible tras el bloqueo');
create temporary table old_card_pin_fixture as select public.ensure_card_by_key(repeat('c',64),'Tarjeta anterior','+51998000002','fyb-loyalty-v1',true)->>'cardId' id;
select is(public.open_legacy_card(repeat('c',64)),true,'Acceso histórico disponible para la transición');
select throws_ok($$select public.register_card_with_pin(repeat('c',64),'Tarjeta anterior','+51998000002','fyb-loyalty-v1',true,repeat('3',64))$$,
  'P0001','CUSTOMER_RECOVERY_REVIEW','Una tarjeta anterior configura PIN mediante la operación que rota la sesión');
select is(public.set_initial_card_pin(repeat('c',64),repeat('3',64),repeat('d',64)),true,'Una sesión anterior válida configura el PIN');
select is(public.get_card_by_key(repeat('d',64))->>'cardId',(select id from old_card_pin_fixture),'Configurar PIN conserva la tarjeta');
select throws_ok($$select public.get_card_by_key(repeat('c',64))$$,'P0001','AUTH_REQUIRED','El PIN invalida el enlace anterior');
update app_private.customers set access_key_hash=repeat('e',64) where contact_phone='+51998000002';
select ok(public.open_legacy_card(repeat('e',64)) and public.login_card_with_pin('+51998000002',repeat('3',64),repeat('f',64))='invalid','Recuperación presencial invalida PIN anterior y permite reconfigurar');
select throws_ok($$select public.get_card_by_key(repeat('d',64))$$,'P0001','AUTH_REQUIRED','Recuperación revoca sesiones PIN anteriores');

select * from finish();
rollback;

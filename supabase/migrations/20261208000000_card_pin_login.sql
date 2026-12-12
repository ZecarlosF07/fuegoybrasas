begin;
grant create on schema public to app_owner;
grant usage on schema extensions to app_owner;
set local role app_owner;

create table app_private.card_pin_credentials (
  customer_id uuid primary key references app_private.customers(id),
  pin_hash text not null,
  failed_attempts smallint not null default 0 check(failed_attempts between 0 and 5),
  attempt_window_until timestamptz
);
create table app_private.card_pin_sessions (
  session_hash text primary key check(session_hash ~ '^[a-f0-9]{64}$'),
  customer_id uuid not null references app_private.customers(id),
  expires_at timestamptz not null
);
create index card_pin_sessions_customer on app_private.card_pin_sessions(customer_id);
alter table app_private.card_pin_credentials enable row level security;
alter table app_private.card_pin_sessions enable row level security;

create or replace function app_private.card_key_customer(p_key_hash text) returns app_private.customers
language plpgsql stable set search_path='' as $$
declare customer app_private.customers;
begin
  if p_key_hash is null or p_key_hash !~ '^[a-f0-9]{64}$' then
    raise exception using errcode='P0001',message='AUTH_REQUIRED';
  end if;
  select u.* into customer from app_private.card_pin_sessions s
    join app_private.customers u on u.id=s.customer_id where s.session_hash=p_key_hash and s.expires_at>now();
  if not found then
    select u.* into customer from app_private.customers u where u.access_key_hash=p_key_hash and u.access_key_expires_at>now()
      and not exists(select 1 from app_private.card_pin_credentials c where c.customer_id=u.id);
  end if;
  if not found then raise exception using errcode='P0001',message='AUTH_REQUIRED'; end if;
  if app_private.card_projection(customer.id) is null then raise exception using errcode='P0001',message='CUSTOMER_RECOVERY_REVIEW'; end if;
  return customer;
end $$;

create function app_private.install_card_pin(p_customer_id uuid,p_pin_proof text,p_session_hash text) returns void
language plpgsql set search_path='' as $$
begin
  if p_pin_proof is null or p_pin_proof !~ '^[a-f0-9]{64}$' or p_session_hash is null or p_session_hash !~ '^[a-f0-9]{64}$' then
    raise exception using errcode='P0001',message='VALIDATION_ERROR';
  end if;
  insert into app_private.card_pin_credentials(customer_id,pin_hash)
    values(p_customer_id,extensions.crypt(p_pin_proof,extensions.gen_salt('bf',10)));
  insert into app_private.card_pin_sessions(session_hash,customer_id,expires_at)
    values(p_session_hash,p_customer_id,now()+interval '365 days');
  insert into app_private.audit_entries(actor_user_id,action,entity_type,entity_id,changed_fields)
    values(p_customer_id,'set_card_pin','customer',p_customer_id::text,jsonb_build_object('actorKind','customer_card','fields',array['pin_configured']));
end $$;

create function public.register_card_with_pin(p_key_hash text,p_display_name text,p_phone text,p_terms_version text,p_terms_accepted boolean,p_pin_proof text) returns jsonb
language plpgsql security definer set search_path='' set statement_timeout='5s' set lock_timeout='2s' as $$
declare card jsonb; customer app_private.customers; existing boolean;
begin
  perform id from public.business_settings where id=1 for share;
  perform pg_advisory_xact_lock(hashtextextended('card-self-registration',0));
  select exists(select 1 from app_private.customers where access_key_hash=p_key_hash) into existing;
  card:=public.ensure_card_by_key(p_key_hash,p_display_name,p_phone,p_terms_version,p_terms_accepted);
  select * into customer from app_private.customers where access_key_hash=p_key_hash for update;
  if not found or customer.contact_phone is distinct from p_phone then raise exception using errcode='P0001',message='AUTH_REQUIRED'; end if;
  if not exists(select 1 from app_private.card_pin_credentials where customer_id=customer.id) then
    if existing then raise exception using errcode='P0001',message='CUSTOMER_RECOVERY_REVIEW'; end if;
    perform app_private.install_card_pin(customer.id,p_pin_proof,p_key_hash);
  end if;
  return card;
end $$;

create function public.set_initial_card_pin(p_key_hash text,p_pin_proof text,p_session_hash text) returns boolean
language plpgsql security definer set search_path='' set statement_timeout='5s' set lock_timeout='2s' as $$
declare customer app_private.customers;
begin
  customer:=app_private.card_key_customer(p_key_hash);
  select * into customer from app_private.customers where id=customer.id for update;
  perform app_private.card_key_customer(p_key_hash);
  if exists(select 1 from app_private.card_pin_credentials where customer_id=customer.id) then return false; end if;
  perform app_private.install_card_pin(customer.id,p_pin_proof,p_session_hash);
  return true;
end $$;

create function public.card_has_pin(p_key_hash text) returns boolean
language plpgsql stable security definer set search_path='' as $$
declare customer app_private.customers;
begin
  customer:=app_private.card_key_customer(p_key_hash);
  return exists(select 1 from app_private.card_pin_credentials where customer_id=customer.id);
end $$;

create function public.open_legacy_card(p_key_hash text) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from app_private.customers u where u.access_key_hash=p_key_hash and u.access_key_expires_at>now()
    and not exists(select 1 from app_private.card_pin_credentials c where c.customer_id=u.id)
    and app_private.card_projection(u.id) is not null);
$$;

create function public.login_card_with_pin(p_phone text,p_pin_proof text,p_session_hash text) returns text
language plpgsql security definer set search_path='' set statement_timeout='5s' set lock_timeout='2s' as $$
declare customer app_private.customers; credential app_private.card_pin_credentials; attempts integer; window_until timestamptz;
begin
  if p_phone is null or p_phone !~ '^[+]519[0-9]{8}$' or p_pin_proof is null or p_pin_proof !~ '^[a-f0-9]{64}$'
    or p_session_hash is null or p_session_hash !~ '^[a-f0-9]{64}$' then return 'invalid'; end if;
  select * into customer from app_private.customers where contact_phone=p_phone for share;
  select * into credential from app_private.card_pin_credentials where customer_id=customer.id for update;
  if not found then return 'invalid'; end if;
  if credential.attempt_window_until>now() and credential.failed_attempts>=5 then return 'limited'; end if;
  if extensions.crypt(p_pin_proof,credential.pin_hash)<>credential.pin_hash or app_private.card_projection(customer.id) is null then
    window_until:=case when credential.attempt_window_until>now() then credential.attempt_window_until else now()+interval '15 minutes' end;
    attempts:=case when credential.attempt_window_until>now() then credential.failed_attempts+1 else 1 end;
    update app_private.card_pin_credentials set failed_attempts=attempts,attempt_window_until=window_until where customer_id=customer.id;
    return case when attempts>=5 then 'limited' else 'invalid' end;
  end if;
  update app_private.card_pin_credentials set failed_attempts=0,attempt_window_until=null where customer_id=customer.id;
  delete from app_private.card_pin_sessions where customer_id=customer.id and expires_at<=now();
  insert into app_private.card_pin_sessions(session_hash,customer_id,expires_at) values(p_session_hash,customer.id,now()+interval '365 days');
  return 'ok';
end $$;

create function public.close_card_pin_session(p_key_hash text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  delete from app_private.card_pin_sessions where session_hash=p_key_hash;
  return true;
end $$;

create function app_private.clear_pin_after_card_recovery() returns trigger
language plpgsql set search_path='' as $$
begin
  delete from app_private.card_pin_sessions where customer_id=new.id;
  delete from app_private.card_pin_credentials where customer_id=new.id;
  return new;
end $$;
create trigger clear_pin_after_card_recovery after update of access_key_hash on app_private.customers
  for each row when (old.access_key_hash is distinct from new.access_key_hash) execute function app_private.clear_pin_after_card_recovery();

revoke all on function public.register_card_with_pin(text,text,text,text,boolean,text),public.set_initial_card_pin(text,text,text),
  public.card_has_pin(text),public.open_legacy_card(text),public.login_card_with_pin(text,text,text),public.close_card_pin_session(text) from public,anon,authenticated;
grant execute on function public.register_card_with_pin(text,text,text,text,boolean,text),public.set_initial_card_pin(text,text,text),
  public.card_has_pin(text),public.open_legacy_card(text),public.login_card_with_pin(text,text,text),public.close_card_pin_session(text) to service_role;

reset role;
revoke create on schema public from app_owner;
notify pgrst, 'reload schema';
commit;

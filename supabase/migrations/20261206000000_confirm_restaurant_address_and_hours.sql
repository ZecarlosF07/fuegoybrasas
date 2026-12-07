begin;
set local role app_owner;

update public.business_settings
set address = 'Jose Conrrado 699, Ica 11003',
    location_verified = true,
    opening_periods = (
      select jsonb_agg(jsonb_build_object('day', day, 'opensAt', '12:00', 'closesAt', '23:00', 'closesNextDay', false) order by day)
      from generate_series(1, 7) as day
    ),
    schedule_confirmed = true,
    revision = revision + 1,
    updated_at = now()
where id = 1;

reset role;
commit;

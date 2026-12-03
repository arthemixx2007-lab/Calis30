begin;

create schema if not exists calis30_internal;
create function calis30_internal.valid_results(value jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare row_data jsonb; entry jsonb;
begin
  if pg_catalog.jsonb_typeof(value) is distinct from 'array' then return false; end if;
  if pg_catalog.jsonb_array_length(value) <> 7 then return false; end if;
  for row_data in select pg_catalog.jsonb_array_elements(value) loop
    if pg_catalog.jsonb_typeof(row_data) is distinct from 'array' then return false; end if;
    if pg_catalog.jsonb_array_length(row_data) > 4 then return false; end if;
    for entry in select pg_catalog.jsonb_array_elements(row_data) loop
      if pg_catalog.jsonb_typeof(entry) is distinct from 'number' then return false; end if;
      if entry::text !~ '^[0-9]{1,3}$' then return false; end if;
    end loop;
  end loop;
  return true;
end;
$$;
create function calis30_internal.valid_details(value jsonb, ids boolean)
returns boolean language plpgsql immutable set search_path = '' as $$
declare entry jsonb;
begin
  if value is null then return true; end if;
  if pg_catalog.jsonb_typeof(value) is distinct from 'array' then return false; end if;
  if pg_catalog.jsonb_array_length(value) <> 7 then return false; end if;
  for entry in select pg_catalog.jsonb_array_elements(value) loop
    if pg_catalog.jsonb_typeof(entry) = 'null' then continue; end if;
    if ids then
      if pg_catalog.jsonb_typeof(entry) <> 'string' or (entry #>> '{}') !~ '^[a-z0-9]{1,32}$' then return false; end if;
    elsif pg_catalog.jsonb_typeof(entry) <> 'number' or entry::text !~ '^[0-9]{1,3}$' then return false;
    end if;
  end loop;
  return true;
end;
$$;
revoke all on schema calis30_internal from public, anon;
revoke all on function calis30_internal.valid_results(jsonb) from public, anon;
revoke all on function calis30_internal.valid_details(jsonb, boolean) from public, anon;
grant usage on schema calis30_internal to authenticated;
grant execute on function calis30_internal.valid_results(jsonb) to authenticated;
grant execute on function calis30_internal.valid_details(jsonb, boolean) to authenticated;

create table public.calis30_workouts (
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id text not null check (workout_id ~ '^[a-f0-9]{64}$'),
  logged_at timestamptz not null check (logged_at >= '2000-01-01'::timestamptz and logged_at < '2101-01-01'::timestamptz),
  week smallint not null check (week between 1 and 4),
  level text not null check (level in ('ini','int','ava')),
  set_count smallint not null check (set_count between 0 and 28),
  results jsonb not null check (calis30_internal.valid_results(results)),
  exercise_ids jsonb check (calis30_internal.valid_details(exercise_ids,true)),
  targets jsonb check (calis30_internal.valid_details(targets,false)),
  duration_seconds smallint check (duration_seconds between 0 and 7200),
  primary key (user_id, workout_id)
);
alter table public.calis30_workouts enable row level security;
revoke all on public.calis30_workouts from public, anon, authenticated;
grant select, insert on public.calis30_workouts to authenticated;
create policy "Read own workouts" on public.calis30_workouts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own workouts" on public.calis30_workouts for insert to authenticated
  with check ((select auth.uid()) = user_id);

commit;

-- TrackMyProgress · compartir el progreso con otra cuenta, SOLO LECTURA
--
-- Diseño (a propósito, por privacidad):
--  * Cada persona decide con quién comparte (desde su Ajustes). Nadie puede darse
--    acceso a sí mismo a la cuenta de otro, ni siquiera el admin.
--  * NO se toca ninguna política RLS de las tablas de datos: las demás cuentas
--    siguen sin poder leer nada directamente. El acceso se hace solo a través de
--    get_shared_progress(), que devuelve un resumen acotado.
--  * Respeta las "Secciones visibles" de quien comparte: lo que tenga desactivado
--    no se envía. El Calendario, las fotos y las notas no se comparten nunca.
--
-- Ejecutar en Supabase → SQL Editor. Hasta entonces, la sección "Compartir mi
-- progreso" de Ajustes mostrará un error al usarla.

create table if not exists public.profile_access (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  viewer_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner_id, viewer_id),
  check (owner_id <> viewer_id)
);

alter table public.profile_access enable row level security;

-- Sin política de insert/update: los accesos solo se crean con grant_progress_access().
create policy "profile_access_select_involved" on public.profile_access
  for select using (auth.uid() = owner_id or auth.uid() = viewer_id);
-- El dueño puede retirar el acceso y quien lo recibe puede dejar de verlo.
create policy "profile_access_delete_involved" on public.profile_access
  for delete using (auth.uid() = owner_id or auth.uid() = viewer_id);

-- Dar acceso (de lectura) a otra cuenta, buscándola por nombre de usuario.
create or replace function public.grant_progress_access(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_viewer uuid;
begin
  if auth.uid() is null then
    raise exception 'unauthorized';
  end if;

  select user_id into v_viewer
  from profiles
  where lower(username) = lower(trim(p_username))
  order by (username = trim(p_username)) desc
  limit 1;

  if v_viewer is null then
    raise exception 'user_not_found';
  end if;
  if v_viewer = auth.uid() then
    raise exception 'self';
  end if;

  insert into profile_access (owner_id, viewer_id)
  values (auth.uid(), v_viewer)
  on conflict do nothing;
end;
$$;

-- Personas con las que yo comparto mi progreso.
create or replace function public.list_progress_viewers()
returns table (viewer_id uuid, username text)
language sql
security definer
set search_path = public
stable
as $$
  select a.viewer_id, p.username
  from profile_access a
  join profiles p on p.user_id = a.viewer_id
  where a.owner_id = auth.uid()
  order by p.username;
$$;

-- Personas que comparten su progreso conmigo.
create or replace function public.list_shared_with_me()
returns table (owner_id uuid, username text)
language sql
security definer
set search_path = public
stable
as $$
  select a.owner_id, p.username
  from profile_access a
  join profiles p on p.user_id = a.owner_id
  where a.viewer_id = auth.uid()
  order by p.username;
$$;

-- Resumen de solo lectura del progreso de p_owner (solo si me ha dado acceso).
create or replace function public.get_shared_progress(p_owner uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_modules jsonb;
  v_result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from profile_access where owner_id = p_owner and viewer_id = auth.uid()
  ) then
    raise exception 'forbidden';
  end if;

  select coalesce(modules, '{}'::jsonb) into v_modules
  from user_module_settings where user_id = p_owner;
  v_modules := coalesce(v_modules, '{}'::jsonb);

  v_result := jsonb_build_object(
    'username', (select username from profiles where user_id = p_owner),
    'modules', v_modules
  );

  if coalesce((v_modules ->> 'gimnasio')::boolean, true) then
    v_result := v_result || jsonb_build_object('gym', jsonb_build_object(
      'workout_dates', coalesce(
        (select jsonb_agg(w.date order by w.date) from workouts w where w.user_id = p_owner), '[]'::jsonb),
      'recent', coalesce((
        select jsonb_agg(to_jsonb(r))
        from (
          select w.date, (select count(*) from workout_sets s where s.workout_id = w.id) as sets
          from workouts w where w.user_id = p_owner
          order by w.date desc limit 10
        ) r), '[]'::jsonb)
    ));
  end if;

  if coalesce((v_modules ->> 'carrera')::boolean, true) then
    v_result := v_result || jsonb_build_object('running', jsonb_build_object(
      'sessions', (select count(*) from running_sessions where user_id = p_owner),
      'km', coalesce((select sum(distance_km) from running_sessions where user_id = p_owner), 0),
      'recent', coalesce((
        select jsonb_agg(to_jsonb(r))
        from (
          select date, distance_km, duration_seconds
          from running_sessions where user_id = p_owner
          order by date desc limit 10
        ) r), '[]'::jsonb)
    ));
  end if;

  if coalesce((v_modules ->> 'pasos')::boolean, true) then
    v_result := v_result || jsonb_build_object('steps', jsonb_build_object(
      'total', coalesce((select sum(steps) from step_logs where user_id = p_owner), 0),
      'days', coalesce((
        select jsonb_agg(to_jsonb(r))
        from (
          select date, steps from step_logs where user_id = p_owner
          order by date desc limit 14
        ) r), '[]'::jsonb)
    ));
  end if;

  if coalesce((v_modules ->> 'estudio')::boolean, true) then
    v_result := v_result || jsonb_build_object('study', jsonb_build_object(
      'minutes_total', coalesce((select sum(duration_minutes) from study_sessions where user_id = p_owner), 0),
      'days', coalesce((
        select jsonb_agg(to_jsonb(r))
        from (
          select date, sum(duration_minutes) as minutes
          from study_sessions where user_id = p_owner
          group by date order by date desc limit 14
        ) r), '[]'::jsonb)
    ));
  end if;

  if coalesce((v_modules ->> 'fisico')::boolean, true) then
    v_result := v_result || jsonb_build_object('weight', coalesce((
      select jsonb_agg(to_jsonb(r))
      from (
        select date, weight_kg from body_weight_logs where user_id = p_owner
        order by date desc limit 30
      ) r), '[]'::jsonb));
  end if;

  if coalesce((v_modules ->> 'dieta')::boolean, true) then
    v_result := v_result || jsonb_build_object('diet', coalesce((
      select jsonb_agg(to_jsonb(r))
      from (
        select date, calories from diet_logs where user_id = p_owner
        order by date desc limit 14
      ) r), '[]'::jsonb));
  end if;

  return v_result;
end;
$$;

revoke all on function public.grant_progress_access(text) from public, anon;
revoke all on function public.list_progress_viewers() from public, anon;
revoke all on function public.list_shared_with_me() from public, anon;
revoke all on function public.get_shared_progress(uuid) from public, anon;

grant execute on function public.grant_progress_access(text) to authenticated;
grant execute on function public.list_progress_viewers() to authenticated;
grant execute on function public.list_shared_with_me() to authenticated;
grant execute on function public.get_shared_progress(uuid) to authenticated;

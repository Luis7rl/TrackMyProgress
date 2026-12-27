-- TrackMyProgress · objetivo de entrenamientos por semana (resumen semanal en Inicio)
-- Ejecutar en Supabase → SQL Editor. Hasta que se ejecute, la app usa 3 por defecto
-- y no se puede guardar un objetivo distinto desde Ajustes.

alter table public.user_goals
  add column if not exists target_weekly_workouts int
  check (target_weekly_workouts is null or target_weekly_workouts between 1 and 14);

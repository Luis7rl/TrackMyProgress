import { DEFAULT_GOALS, fetchGoals } from './goals'
import { fetchAllWorkoutSets, findRecords } from './records'
import { fetchPointsSummary, fetchRedemptions } from './rewards'
import { findRunRecords } from './runRecords'
import { computeBestStreak, countPerfectWeeks, streakBonusWeeks } from './streaks'
import { supabase } from './supabaseClient'

// Redondea hacia abajo a 1 decimal: así un 9,96 no desbloquea por error la meta de 10.
export const floor1 = (n) => Math.floor(n * 10) / 10

const CACHE_MS = 60 * 1000
let cache = null

// Todas las estadísticas de las que salen los logros y la experiencia. Se guarda
// un minuto en memoria para que Inicio y Logros no repitan las mismas consultas.
export function fetchProgressStats({ admin = false } = {}) {
  if (cache && cache.admin === admin && Date.now() - cache.at < CACHE_MS) return cache.promise
  const promise = loadStats(admin)
  cache = { admin, at: Date.now(), promise }
  promise.catch(() => {
    if (cache?.promise === promise) cache = null
  })
  return promise
}

export function clearProgressStatsCache() {
  cache = null
}

async function loadStats(admin) {
  const [
    { data: workouts, error: wErr },
    { data: running, error: rErr },
    { data: steps, error: sErr },
    { data: study, error: stErr },
    { data: weights, error: wgErr },
    { count: dietDays, error: dErr },
    allSets,
    goals,
    pointsData,
  ] = await Promise.all([
    supabase.from('workouts').select('date'),
    supabase.from('running_sessions').select('id, date, distance_km, duration_seconds, created_at'),
    supabase.from('step_logs').select('steps'),
    supabase.from('study_sessions').select('duration_minutes'),
    supabase.from('body_weight_logs').select('date, weight_kg').order('date', { ascending: true }),
    supabase.from('diet_logs').select('id', { count: 'exact', head: true }),
    fetchAllWorkoutSets(),
    fetchGoals().catch(() => DEFAULT_GOALS),
    admin ? Promise.all([fetchPointsSummary(), fetchRedemptions()]).catch(() => null) : null,
  ])

  const err = wErr || rErr || sErr || stErr || wgErr || dErr
  if (err) throw err

  const dates = workouts.map((w) => w.date)
  const firstWeight = weights[0] ? Number(weights[0].weight_kg) : null
  const lastWeight = weights.length ? Number(weights[weights.length - 1].weight_kg) : null
  const target = goals.target_weight_kg
  const weightGoalReached =
    firstWeight != null &&
    target != null &&
    weights.length >= 2 &&
    ((firstWeight > target && lastWeight <= target) || (firstWeight < target && lastWeight >= target))
  const lifted = allSets.reduce((sum, x) => sum + (x.weight_kg && x.reps ? x.weight_kg * x.reps : 0), 0)

  return {
    workouts: workouts.length,
    bestStreak: computeBestStreak(dates),
    bonusWeeks: streakBonusWeeks(dates).filter((w) => w.points > 0).length,
    perfectWeeks: countPerfectWeeks(dates, goals.target_weekly_workouts ?? DEFAULT_GOALS.target_weekly_workouts),
    sets: allSets.length,
    volumeTons: floor1(lifted / 1000),
    exercises: new Set(allSets.map((x) => x.exercise_name.trim().toLowerCase())).size,
    records: findRecords(allSets).length,
    runs: running.length,
    km: floor1(running.reduce((sum, r) => sum + Number(r.distance_km), 0)),
    longestRun: floor1(running.reduce((max, r) => Math.max(max, Number(r.distance_km)), 0)),
    runRecords: Object.keys(findRunRecords(running).byId).length,
    totalSteps: steps.reduce((sum, x) => sum + x.steps, 0),
    bestSteps: steps.reduce((max, x) => Math.max(max, x.steps), 0),
    activeStepDays: steps.filter((x) => x.steps >= 10000).length,
    studyHours: floor1(study.reduce((sum, x) => sum + x.duration_minutes, 0) / 60),
    dietDays: dietDays ?? 0,
    weightLogs: weights.length,
    weightChange: firstWeight != null ? floor1(Math.abs(lastWeight - firstWeight)) : 0,
    weightGoalReached,
    points: pointsData ? pointsData[0].earned : 0,
    redemptions: pointsData ? pointsData[1].length : 0,
  }
}

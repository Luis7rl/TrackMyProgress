import { summarizeChallenges } from './challenges'
import { DEFAULT_GOALS, fetchGoals } from './goals'
import { fetchAllWorkoutSets, findRecords } from './records'
import { fetchPointsSummary, fetchRedemptions, TARGET_CALORIES } from './rewards'
import { findRunRecords } from './runRecords'
import { computeBestStreak, countPerfectWeeks, longestDayStreak, streakBonusWeeks } from './streaks'
import { supabase } from './supabaseClient'

// Redondea hacia abajo a 1 decimal: así un 9,96 no desbloquea por error la meta de 10.
export const floor1 = (n) => Math.floor(n * 10) / 10

// Supabase devuelve como mucho 1000 filas por consulta: se pide por páginas.
async function fetchAll(table, columns) {
  const rows = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(columns).order('id').range(from, from + 999)
    if (error) throw error
    rows.push(...data)
    if (data.length < 1000) return rows
  }
}

const CACHE_MS = 60 * 1000
let cache = null

// Todas las estadísticas de las que salen los logros, los retos y la experiencia.
// Se guarda un minuto en memoria para que Inicio y Logros no repitan las consultas.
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

const emptyMonth = () => ({
  workouts: 0, records: 0, sets: 0, km: 0, runs: 0, steps: 0, stepDays: 0,
  studyMinutes: 0, dietDays: 0, dietOnTarget: 0, weightLogs: 0,
})

async function loadStats(admin) {
  const [workouts, running, steps, study, weights, diet, allSets, goals, pointsData] = await Promise.all([
    fetchAll('workouts', 'date'),
    fetchAll('running_sessions', 'id, date, distance_km, duration_seconds, created_at'),
    fetchAll('step_logs', 'date, steps'),
    fetchAll('study_sessions', 'date, duration_minutes'),
    fetchAll('body_weight_logs', 'date, weight_kg'),
    fetchAll('diet_logs', 'date, calories'),
    fetchAllWorkoutSets(),
    fetchGoals().catch(() => DEFAULT_GOALS),
    admin ? Promise.all([fetchPointsSummary(), fetchRedemptions()]).catch(() => null) : null,
  ])

  weights.sort((a, b) => a.date.localeCompare(b.date))
  const dates = workouts.map((w) => w.date)
  const records = findRecords(allSets)
  const runRecordCount = Object.keys(findRunRecords(running).byId).length

  const firstWeight = weights[0] ? Number(weights[0].weight_kg) : null
  const lastWeight = weights.length ? Number(weights[weights.length - 1].weight_kg) : null
  const target = goals.target_weight_kg
  const weightGoalReached =
    firstWeight != null &&
    target != null &&
    weights.length >= 2 &&
    ((firstWeight > target && lastWeight <= target) || (firstWeight < target && lastWeight >= target))

  // Todo agrupado por mes: de aquí salen los retos mensuales y los "mejor mes".
  const byMonth = {}
  const month = (date) => (byMonth[date.slice(0, 7)] ??= emptyMonth())
  for (const w of workouts) month(w.date).workouts++
  for (const r of records) month(r.date).records++
  for (const s of allSets) if (s.workouts?.date) month(s.workouts.date).sets++
  for (const r of running) {
    const m = month(r.date)
    m.km += Number(r.distance_km)
    m.runs++
  }
  for (const s of steps) {
    const m = month(s.date)
    m.steps += s.steps
    if (s.steps >= 10000) m.stepDays++
  }
  for (const s of study) month(s.date).studyMinutes += s.duration_minutes
  for (const d of diet) {
    const m = month(d.date)
    m.dietDays++
    if (d.calories < TARGET_CALORIES) m.dietOnTarget++
  }
  for (const w of weights) month(w.date).weightLogs++
  for (const m of Object.values(byMonth)) {
    m.km = floor1(m.km)
    m.studyHours = floor1(m.studyMinutes / 60)
  }
  const bestMonth = (stat) => Object.values(byMonth).reduce((max, m) => Math.max(max, m[stat]), 0)
  const challenges = summarizeChallenges(byMonth)

  const setsPerWorkout = {}
  for (const s of allSets) setsPerWorkout[s.workout_id] = (setsPerWorkout[s.workout_id] ?? 0) + 1
  const studyPerDay = {}
  for (const s of study) studyPerDay[s.date] = (studyPerDay[s.date] ?? 0) + s.duration_minutes
  const lifted = allSets.reduce((sum, x) => sum + (x.weight_kg && x.reps ? x.weight_kg * x.reps : 0), 0)
  const onTargetDays = diet.filter((d) => d.calories < TARGET_CALORIES).map((d) => d.date)

  return {
    byMonth,
    workouts: workouts.length,
    bestStreak: computeBestStreak(dates),
    bonusWeeks: streakBonusWeeks(dates).filter((w) => w.points > 0).length,
    perfectWeeks: countPerfectWeeks(dates, goals.target_weekly_workouts ?? DEFAULT_GOALS.target_weekly_workouts),
    activeWeeks: countPerfectWeeks(dates, 1),
    bestMonthWorkouts: bestMonth('workouts'),
    sets: allSets.length,
    totalReps: allSets.reduce((sum, x) => sum + (x.reps ?? 0), 0),
    maxWeight: allSets.reduce((max, x) => Math.max(max, Number(x.weight_kg) || 0), 0),
    maxSetsInWorkout: Object.values(setsPerWorkout).reduce((max, c) => Math.max(max, c), 0),
    volumeTons: floor1(lifted / 1000),
    exercises: new Set(allSets.map((x) => x.exercise_name.trim().toLowerCase())).size,
    records: records.length,
    runs: running.length,
    km: floor1(running.reduce((sum, r) => sum + Number(r.distance_km), 0)),
    longestRun: floor1(running.reduce((max, r) => Math.max(max, Number(r.distance_km)), 0)),
    bestMonthKm: bestMonth('km'),
    runRecords: runRecordCount,
    totalSteps: steps.reduce((sum, x) => sum + x.steps, 0),
    bestSteps: steps.reduce((max, x) => Math.max(max, x.steps), 0),
    activeStepDays: steps.filter((x) => x.steps >= 10000).length,
    bestMonthSteps: bestMonth('steps'),
    studyHours: floor1(study.reduce((sum, x) => sum + x.duration_minutes, 0) / 60),
    bestStudyDay: floor1(Math.max(0, ...Object.values(studyPerDay)) / 60),
    dietDays: diet.length,
    dietOnTarget: onTargetDays.length,
    bestDietStreak: longestDayStreak(onTargetDays),
    weightLogs: weights.length,
    weightChange: firstWeight != null ? floor1(Math.abs(lastWeight - firstWeight)) : 0,
    weightGoalReached,
    challengesDone: challenges.done,
    challengeXp: challenges.xp,
    roundMonths: challenges.roundMonths,
    points: pointsData ? pointsData[0].earned : 0,
    redemptions: pointsData ? pointsData[1].length : 0,
  }
}

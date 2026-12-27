import { computePoints, sumPoints, TARGET_CALORIES } from './rewards'
import { streakBonusWeeks } from './streaks'
import { supabase } from './supabaseClient'

const keyOf = (year, month) => `${year}-${String(month + 1).padStart(2, '0')}-01`

// Resumen del mes en curso y del anterior. Los puntos solo se calculan si
// `withPoints` (las recompensas son solo de la cuenta admin).
export async function fetchMonthlySummary({ withPoints = false, now = new Date() } = {}) {
  const y = now.getFullYear()
  const m = now.getMonth()
  const start = keyOf(y, m)
  const prevStart = m === 0 ? keyOf(y - 1, 11) : keyOf(y, m - 1)
  const nextStart = m === 11 ? keyOf(y + 1, 0) : keyOf(y, m + 1)
  // Mes anterior hasta el mismo día de hoy: así la comparación es justa aunque el
  // mes en curso vaya a medias (si no, a principios de mes todo saldría "peor").
  const prevDays = new Date(y, m, 0).getDate()
  const prevSameDayEnd = keyOf(y, m - 1 < 0 ? 0 : m - 1).slice(0, 8) + String(Math.min(now.getDate(), prevDays)).padStart(2, '0')
  const prevEnd = new Date(`${prevSameDayEnd}T00:00:00`)
  prevEnd.setDate(prevEnd.getDate() + 1)
  const prevEndKey = `${prevEnd.getFullYear()}-${String(prevEnd.getMonth() + 1).padStart(2, '0')}-${String(prevEnd.getDate()).padStart(2, '0')}`

  const [workouts, running, steps, study, diet] = await Promise.all([
    supabase.from('workouts').select('date'), // todas: la racha necesita el historial entero
    supabase.from('running_sessions').select('date, distance_km').gte('date', prevStart),
    supabase.from('step_logs').select('date, steps').gte('date', prevStart),
    supabase.from('study_sessions').select('date, duration_minutes').gte('date', prevStart),
    withPoints
      ? supabase.from('diet_logs').select('date, calories').gte('date', prevStart)
      : Promise.resolve({ data: [], error: null }),
  ])
  const error = workouts.error || running.error || steps.error || study.error || diet.error
  if (error) throw error

  const allDates = workouts.data.map((w) => w.date)
  const bonusWeeks = streakBonusWeeks(allDates)

  const summarize = (from, to) => {
    const inRange = (row) => row.date >= from && row.date < to
    const gym = allDates.filter((d) => d >= from && d < to).length
    const km = running.data.filter(inRange).reduce((sum, r) => sum + Number(r.distance_km), 0)
    const stepsTotal = steps.data.filter(inRange).reduce((sum, r) => sum + r.steps, 0)
    const studyHours = study.data.filter(inRange).reduce((sum, r) => sum + r.duration_minutes, 0) / 60
    const result = { gym, km, steps: stepsTotal, studyHours: Math.round(studyHours * 10) / 10, points: null }
    if (withPoints) {
      const weeks = bonusWeeks.filter((w) => w.weekKey >= from && w.weekKey < to)
      result.points = sumPoints(
        computePoints({
          workouts: gym,
          km,
          steps: stepsTotal,
          studyHours,
          dietDays: diet.data.filter(inRange).filter((d) => d.calories < TARGET_CALORIES).length,
          streakWeeks: weeks.filter((w) => w.points > 0).length,
          streakPoints: weeks.reduce((sum, w) => sum + w.points, 0),
        }),
      )
    }
    return result
  }

  return {
    monthName: now.toLocaleDateString('es-ES', { month: 'long' }),
    prevMonthName: new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'long' }),
    current: summarize(start, nextStart),
    prev: summarize(prevStart, prevEndKey),
  }
}

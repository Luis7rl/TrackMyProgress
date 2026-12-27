import { mondayOf, toDateKey } from './dates'

// Semanas seguidas (hasta la actual) con al menos un entrenamiento. Si en la
// semana actual todavía no has entrenado, no rompe la racha: aún estás a tiempo.
export function computeWeekStreak(dates) {
  const weeks = new Set(dates.map((d) => toDateKey(mondayOf(`${d}T00:00:00`))))
  let streak = 0
  let cursor = mondayOf(new Date())
  let isCurrentWeek = true

  for (;;) {
    const key = toDateKey(cursor)
    if (weeks.has(key)) {
      streak++
    } else if (!isCurrentWeek) {
      break
    }
    isCurrentWeek = false
    cursor.setDate(cursor.getDate() - 7)
  }

  return streak
}

// La racha de semanas más larga de todo el historial.
export function computeBestStreak(dates) {
  const mondays = [...new Set(dates.map((d) => mondayOf(`${d}T00:00:00`).getTime()))].sort((a, b) => a - b)
  let best = 0
  let run = 0
  let prev = null
  for (const ts of mondays) {
    const consecutive = prev !== null && Math.round((ts - prev) / (7 * 24 * 60 * 60 * 1000)) === 1
    run = consecutive ? run + 1 : 1
    best = Math.max(best, run)
    prev = ts
  }
  return best
}

// Puntos extra por constancia: desde la 2ª semana seguida entrenando, cada semana
// da un bonus que crece 10 puntos por semana de racha, con tope en la 6ª (+50).
export const STREAK_BONUS = { perWeek: 10, maxWeeks: 5 }

// Una entrada por cada semana con entreno: su lunes, su posición en la racha y
// los puntos extra que da. Sirve para el total y para repartirlos por meses.
export function streakBonusWeeks(dates) {
  const mondays = [...new Set(dates.map((d) => mondayOf(`${d}T00:00:00`).getTime()))].sort((a, b) => a - b)
  const weeks = []
  let run = 0
  let prev = null
  for (const ts of mondays) {
    const consecutive = prev !== null && Math.round((ts - prev) / (7 * 24 * 60 * 60 * 1000)) === 1
    run = consecutive ? run + 1 : 1
    prev = ts
    weeks.push({
      weekKey: toDateKey(new Date(ts)),
      position: run,
      points: Math.min(run - 1, STREAK_BONUS.maxWeeks) * STREAK_BONUS.perWeek,
    })
  }
  return weeks
}

// Semanas (no tienen que ser seguidas) con al menos `goal` entrenamientos.
export function countPerfectWeeks(dates, goal) {
  const perWeek = {}
  for (const d of dates) {
    const key = toDateKey(mondayOf(`${d}T00:00:00`))
    perWeek[key] = (perWeek[key] ?? 0) + 1
  }
  return Object.values(perWeek).filter((n) => n >= goal).length
}

// Racha más larga de días seguidos (calendario) dentro de una lista de fechas AAAA-MM-DD.
export function longestDayStreak(dateKeys) {
  const days = [...new Set(dateKeys)].map((d) => Date.parse(`${d}T00:00:00Z`)).sort((a, b) => a - b)
  let best = 0
  let run = 0
  let prev = null
  for (const t of days) {
    run = prev !== null && t - prev === 86400000 ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

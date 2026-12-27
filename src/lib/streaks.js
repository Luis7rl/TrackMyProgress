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

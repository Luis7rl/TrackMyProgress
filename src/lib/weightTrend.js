// Tendencia del peso: cada punto lleva la media de los pesajes de los últimos
// TREND_DAYS días (incluido él), que suaviza los altibajos diarios (agua, comidas...).

const DAY = 24 * 60 * 60 * 1000
export const TREND_DAYS = 7

const timeOf = (date) => new Date(`${date}T00:00:00`).getTime()

// `entries` ordenadas de más antigua a más reciente.
export function trendSeries(entries) {
  return entries.map((e, i) => {
    const t = timeOf(e.date)
    let sum = 0
    let n = 0
    for (let j = i; j >= 0; j--) {
      if (t - timeOf(entries[j].date) >= TREND_DAYS * DAY) break
      sum += Number(entries[j].weight_kg)
      n++
    }
    return { id: e.id, date: e.date, t, weight: Number(e.weight_kg), trend: sum / n }
  })
}

// Cambio de la tendencia en los últimos `days` días (o desde el primer registro si
// hay menos historial). Devuelve null si solo hay un punto.
export function trendChange(series, days = 30) {
  const last = series[series.length - 1]
  if (!last) return null
  const cutoff = last.t - days * DAY
  const base = [...series].reverse().find((p) => p.t <= cutoff) ?? series[0]
  if (base === last) return null
  return { value: Math.round((last.trend - base.trend) * 10) / 10, days: Math.round((last.t - base.t) / DAY) }
}

// Filtra la serie a los últimos `days` días respecto al último registro (null = todo).
export function lastDays(series, days) {
  if (!days || series.length === 0) return series
  const cutoff = series[series.length - 1].t - days * DAY
  return series.filter((p) => p.t >= cutoff)
}

// Récords de carrera. Dos marcas:
//  - distancia: la carrera más larga
//  - ritmo: el mejor min/km, solo en carreras de al menos MIN_PACE_KM (una salida
//    corta y rápida no es un récord de ritmo comparable)
// Como en gimnasio, la primera carrera solo fija la referencia: no cuenta como récord.

export const MIN_PACE_KM = 3

const paceOf = (s) => s.duration_seconds / Number(s.distance_km)

export function findRunRecords(sessions) {
  const ordered = [...sessions].sort(
    (a, b) => a.date.localeCompare(b.date) || String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')),
  )
  const byId = {} // id -> ['distance', 'pace']
  let bestDistance = null
  let bestPace = null
  let seen = 0

  for (const s of ordered) {
    const km = Number(s.distance_km)
    if (!km || !s.duration_seconds) continue
    const broke = []
    if (bestDistance && km > Number(bestDistance.distance_km)) broke.push('distance')
    if (km >= MIN_PACE_KM && bestPace && paceOf(s) < paceOf(bestPace)) broke.push('pace')
    if (seen > 0 && broke.length) byId[s.id] = broke
    if (!bestDistance || km > Number(bestDistance.distance_km)) bestDistance = s
    if (km >= MIN_PACE_KM && (!bestPace || paceOf(s) < paceOf(bestPace))) bestPace = s
    seen++
  }

  return { bestDistance, bestPace, byId }
}

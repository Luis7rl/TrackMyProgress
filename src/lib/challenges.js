// Retos del mes: cada mes toca un reto de cada categoría, elegido al azar pero de
// forma fija a partir del mes (todos ven lo mismo y no cambia al recargar). La
// dificultad también varía, y da más experiencia cuanto más difícil.

export const CHALLENGE_XP = [100, 200, 350]
export const DIFFICULTY_LABELS = ['Fácil', 'Medio', 'Difícil']
// Con este número de retos completados el mes cuenta como "mes redondo".
export const ROUND_MONTH = 5

const n = (x) => x.toLocaleString('es-ES')

const POOL = [
  { cat: 'gimnasio', module: 'gimnasio', icon: '🏋️', stat: 'workouts', targets: [8, 12, 16], text: (t) => `Entrena ${t} veces este mes` },
  { cat: 'gimnasio', module: 'gimnasio', icon: '🏆', stat: 'records', targets: [1, 3, 5], text: (t) => `Bate ${t} ${t === 1 ? 'récord personal' : 'récords personales'}` },
  { cat: 'gimnasio', module: 'gimnasio', icon: '🔩', stat: 'sets', targets: [80, 140, 200], text: (t) => `Haz ${t} series en el gimnasio` },
  { cat: 'carrera', module: 'carrera', icon: '🏃', stat: 'km', targets: [15, 30, 50], text: (t) => `Corre ${t} km en el mes` },
  { cat: 'carrera', module: 'carrera', icon: '👟', stat: 'runs', targets: [3, 6, 10], text: (t) => `Sal a correr ${t} veces` },
  { cat: 'pasos', module: 'pasos', icon: '👣', stat: 'steps', targets: [150000, 250000, 350000], text: (t) => `Suma ${n(t)} pasos` },
  { cat: 'pasos', module: 'pasos', icon: '🥾', stat: 'stepDays', targets: [8, 14, 20], text: (t) => `Supera los 10.000 pasos en ${t} días` },
  { cat: 'estudio', module: 'estudio', icon: '📚', stat: 'studyHours', targets: [6, 12, 20], text: (t) => `Estudia ${t} horas este mes` },
  { cat: 'dieta', module: 'dieta', icon: '🍎', stat: 'dietDays', targets: [15, 22, 28], text: (t) => `Registra tu dieta ${t} días` },
  { cat: 'dieta', module: 'dieta', icon: '🥗', stat: 'dietOnTarget', targets: [10, 16, 22], text: (t) => `Cumple tu meta de calorías ${t} días` },
  { cat: 'fisico', module: 'fisico', icon: '⚖️', stat: 'weightLogs', targets: [3, 6, 10], text: (t) => `Pésate ${t} veces este mes` },
]

const CATEGORIES = [...new Set(POOL.map((c) => c.cat))]

// Hash sencillo (FNV-1a) para elegir de forma estable según el mes.
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  // Mezcla final para que cadenas parecidas (meses seguidos) no den resultados parecidos.
  h ^= h >>> 16
  h = Math.imul(h, 2246822507)
  h ^= h >>> 13
  h = Math.imul(h, 3266489909)
  h ^= h >>> 16
  return h >>> 0
}

export const monthKeyOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

export function challengesForMonth(monthKey) {
  return CATEGORIES.map((cat) => {
    const options = POOL.filter((c) => c.cat === cat)
    const entry = options[hash(`${monthKey}|${cat}|tipo`) % options.length]
    const diff = hash(`${monthKey}|${cat}|nivel`) % 3
    const target = entry.targets[diff]
    return {
      id: `${monthKey}-${entry.stat}`,
      cat,
      module: entry.module,
      icon: entry.icon,
      stat: entry.stat,
      target,
      diff,
      xp: CHALLENGE_XP[diff],
      text: entry.text(target),
    }
  })
}

export function evaluateMonth(monthKey, monthStats = {}) {
  return challengesForMonth(monthKey).map((c) => {
    const current = monthStats[c.stat] ?? 0
    return { ...c, current, done: current >= c.target }
  })
}

// Recorre todos los meses con datos: retos completados, su experiencia y meses redondos.
export function summarizeChallenges(byMonth) {
  let done = 0
  let xp = 0
  let roundMonths = 0
  for (const [key, ms] of Object.entries(byMonth)) {
    const completed = evaluateMonth(key, ms).filter((c) => c.done)
    done += completed.length
    xp += completed.reduce((sum, c) => sum + c.xp, 0)
    if (completed.length >= ROUND_MONTH) roundMonths++
  }
  return { done, xp, roundMonths }
}

export const MONTH_NAMES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

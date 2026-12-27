import { ACHIEVEMENT_GROUPS, buildAchievements, isUnlocked } from './achievements'

// Experiencia: a diferencia de los puntos de Recompensas, no se gasta nunca, así
// que el nivel solo sube. Se calcula al vuelo con todo el historial, igual que los
// puntos, de modo que cambiar estas reglas recalcula también lo pasado.
export const XP_RULES = [
  { key: 'workouts', label: 'Entrenamientos', icon: '🏋️', xp: 25, of: (s) => s.workouts, unit: 'entrenos' },
  { key: 'records', label: 'Récords de gimnasio', icon: '🏆', xp: 30, of: (s) => s.records, unit: 'récords' },
  { key: 'km', label: 'Kilómetros corridos', icon: '🏃', xp: 5, of: (s) => s.km, unit: 'km' },
  { key: 'runRecords', label: 'Récords de carrera', icon: '⚡', xp: 40, of: (s) => s.runRecords, unit: 'récords' },
  { key: 'steps', label: 'Pasos', icon: '👟', xp: 2, of: (s) => s.totalSteps / 1000, unit: 'miles' },
  { key: 'study', label: 'Horas de estudio', icon: '📚', xp: 10, of: (s) => s.studyHours, unit: 'h' },
  { key: 'diet', label: 'Días de dieta registrados', icon: '🍎', xp: 12, of: (s) => s.dietDays, unit: 'días' },
  { key: 'weight', label: 'Pesajes', icon: '⚖️', xp: 5, of: (s) => s.weightLogs, unit: 'pesajes' },
  { key: 'streak', label: 'Semanas de racha', icon: '🔥', xp: 20, of: (s) => s.bonusWeeks, unit: 'semanas' },
  { key: 'challenges', label: 'Retos del mes completados', icon: '📅', xp: 1, of: (s) => s.challengeXp, unit: 'retos', amountOf: (s) => s.challengesDone },
  { key: 'perfect', label: 'Semanas perfectas', icon: '🎯', xp: 40, of: (s) => s.perfectWeeks, unit: 'semanas' },
]

// Experiencia al desbloquear un logro, según su nivel (bronce → leyenda).
export const ACHIEVEMENT_XP = [50, 100, 200, 400, 800, 1500]

// Los de Recompensas solo existen en una cuenta, y los de nivel dependen de la propia
// experiencia, así que ninguno de los dos da experiencia.
const COUNTED_GROUPS = new Set(ACHIEVEMENT_GROUPS.filter((g) => !g.adminOnly && g.key !== 'nivel').map((g) => g.key))

export function computeXp(stats, achievements) {
  const parts = XP_RULES.map((r) => {
    const value = r.of(stats)
    return { key: r.key, label: r.label, icon: r.icon, amount: r.amountOf ? r.amountOf(stats) : value, unit: r.unit, xp: Math.round(value * r.xp) }
  })
  const unlocked = achievements.filter((a) => COUNTED_GROUPS.has(a.group) && isUnlocked(a))
  parts.push({
    key: 'achievements',
    label: 'Logros desbloqueados',
    icon: '🏅',
    amount: unlocked.length,
    unit: 'logros',
    xp: unlocked.reduce((sum, a) => sum + ACHIEVEMENT_XP[a.tier], 0),
  })
  return { total: parts.reduce((sum, p) => sum + p.xp, 0), parts }
}

// Experiencia total necesaria para llegar al nivel n: 15 · (n − 1)^2.5.
// Cada nivel cuesta bastante más que el anterior: pasar del 15 al 30 pide unas 6
// veces lo acumulado hasta el 15, no el doble. Referencias: nivel 5 = 480 XP,
// 10 = 3.500, 15 = 11.000, 30 = 68.000, 50 = 252.000, 100 = 1,5 millones y
// 1000 = 473 millones (a propósito, casi inalcanzable).
export const MAX_LEVEL = 1000
export const xpToReach = (level) => Math.round(15 * (level - 1) ** 2.5)

export const LEVEL_TITLES = [
  { from: 1, name: 'Novato', color: '#cd7f32' },
  { from: 5, name: 'Aprendiz', color: '#cbd5e1' },
  { from: 10, name: 'Constante', color: '#facc15' },
  { from: 15, name: 'Atleta', color: '#2dd4bf' },
  { from: 20, name: 'Veterano', color: '#60a5fa' },
  { from: 30, name: 'Élite', color: '#a78bfa' },
  { from: 40, name: 'Maestro', color: '#d946ef' },
  { from: 50, name: 'Leyenda', color: '#f97316' },
  { from: 100, name: 'Campeón', color: '#fb7185' },
  { from: 150, name: 'Titán', color: '#f43f5e' },
  { from: 250, name: 'Semidiós', color: '#e879f9' },
  { from: 500, name: 'Inmortal', color: '#fde047' },
  { from: 1000, name: 'Eterno', color: '#ffffff' },
]

export const titleFor = (level) => [...LEVEL_TITLES].reverse().find((t) => level >= t.from)

export function levelInfo(xp) {
  let level = 1
  while (level < MAX_LEVEL && xp >= xpToReach(level + 1)) level++
  const start = xpToReach(level)
  const maxed = level >= MAX_LEVEL
  const next = maxed ? start : xpToReach(level + 1)
  return {
    level,
    maxed,
    title: titleFor(level),
    xp,
    inLevel: xp - start,
    needed: next - start,
    percent: maxed ? 100 : ((xp - start) / (next - start)) * 100,
    toNext: maxed ? 0 : next - xp,
  }
}

// Logros, experiencia y nivel de una vez. Los logros de "nivel" dependen del nivel y
// no dan experiencia, así que se calcula primero sin ellos y luego se rehacen.
export function computeProgress(stats) {
  const xp = computeXp(stats, buildAchievements({ ...stats, level: 0 }))
  const level = levelInfo(xp.total)
  return { xp, level, achievements: buildAchievements({ ...stats, level: level.level }) }
}

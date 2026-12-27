import { ACHIEVEMENT_GROUPS, isUnlocked } from './achievements'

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
  { key: 'perfect', label: 'Semanas perfectas', icon: '🎯', xp: 40, of: (s) => s.perfectWeeks, unit: 'semanas' },
]

// Experiencia al desbloquear un logro, según su nivel (bronce → leyenda).
export const ACHIEVEMENT_XP = [50, 100, 200, 400, 800, 1500]

// Los logros de Recompensas solo existen en una cuenta, así que no cuentan.
const COUNTED_GROUPS = new Set(ACHIEVEMENT_GROUPS.filter((g) => !g.adminOnly).map((g) => g.key))

export function computeXp(stats, achievements) {
  const parts = XP_RULES.map((r) => {
    const amount = r.of(stats)
    return { key: r.key, label: r.label, icon: r.icon, amount, unit: r.unit, xp: Math.round(amount * r.xp) }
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

// Experiencia total necesaria para llegar al nivel n: 100, 300, 600, 1.000...
// (cada nivel cuesta 100 más que el anterior), así el nivel 10 son 4.500 XP,
// el 20 son 19.000 y el 50 son 122.500.
export const xpToReach = (level) => 50 * level * (level - 1)

export const LEVEL_TITLES = [
  { from: 1, name: 'Novato', color: '#cd7f32' },
  { from: 5, name: 'Aprendiz', color: '#cbd5e1' },
  { from: 10, name: 'Constante', color: '#facc15' },
  { from: 15, name: 'Atleta', color: '#2dd4bf' },
  { from: 20, name: 'Veterano', color: '#60a5fa' },
  { from: 30, name: 'Élite', color: '#a78bfa' },
  { from: 40, name: 'Maestro', color: '#d946ef' },
  { from: 50, name: 'Leyenda', color: '#f97316' },
]

export const titleFor = (level) => [...LEVEL_TITLES].reverse().find((t) => level >= t.from)

export function levelInfo(xp) {
  let level = 1
  while (xp >= xpToReach(level + 1)) level++
  const start = xpToReach(level)
  const next = xpToReach(level + 1)
  return {
    level,
    title: titleFor(level),
    xp,
    inLevel: xp - start,
    needed: next - start,
    percent: ((xp - start) / (next - start)) * 100,
    toNext: next - xp,
  }
}

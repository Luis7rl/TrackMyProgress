// Cada logro tiene un valor actual y una meta: está desbloqueado cuando
// current >= target. `module` es la sección de la app de la que depende, para
// ocultar los logros de secciones que el usuario tiene desactivadas.

export const ACHIEVEMENT_GROUPS = [
  { key: 'constancia', label: 'Constancia', icon: '🔥', module: 'gimnasio' },
  { key: 'entrenos', label: 'Entrenamientos', icon: '🏋️', module: 'gimnasio' },
  { key: 'records', label: 'Récords', icon: '🏆', module: 'gimnasio' },
  { key: 'carrera', label: 'Carrera', icon: '🏃', module: 'carrera' },
  { key: 'pasos', label: 'Pasos', icon: '👟', module: 'pasos' },
  { key: 'estudio', label: 'Estudio', icon: '📚', module: 'estudio' },
  { key: 'fisico', label: 'Físico', icon: '📸', module: 'fisico' },
]

const fmt = (n) => n.toLocaleString('es-ES')

function ladder(group, icon, values, build) {
  return values.map((target, i) => ({ group, icon, target, ...build(target, i) }))
}

export function buildAchievements(s) {
  return [
    ...ladder('constancia', '🔥', [2, 4, 8, 12, 26, 52], (n) => ({
      id: `streak-${n}`,
      name: `${n} semanas seguidas`,
      desc: `Entrena al menos una vez a la semana durante ${n} semanas seguidas.`,
      current: s.bestStreak,
    })),

    ...ladder('entrenos', '🏋️', [1, 10, 25, 50, 100, 250], (n) => ({
      id: `workouts-${n}`,
      name: n === 1 ? 'Primer entrenamiento' : `${n} entrenamientos`,
      desc: n === 1 ? 'Registra tu primer entrenamiento.' : `Registra ${n} entrenamientos.`,
      current: s.workouts,
    })),

    ...ladder('records', '🏆', [1, 10, 25, 50], (n) => ({
      id: `records-${n}`,
      name: n === 1 ? 'Primer récord' : `${n} récords`,
      desc: n === 1 ? 'Bate un récord personal en un ejercicio.' : `Bate ${n} récords personales.`,
      current: s.records,
    })),

    ...ladder('carrera', '🏃', [10, 50, 100, 250], (n) => ({
      id: `km-${n}`,
      name: `${n} km corridos`,
      desc: `Suma ${n} km entre todas tus carreras.`,
      current: Math.floor(s.km),
    })),
    {
      id: 'runs-10',
      group: 'carrera',
      icon: '🏃',
      name: '10 salidas a correr',
      desc: 'Registra 10 sesiones de carrera.',
      current: s.runs,
      target: 10,
    },

    ...ladder('pasos', '👟', [100000, 500000, 1000000], (n) => ({
      id: `steps-${n}`,
      name: `${fmt(n)} pasos`,
      desc: `Suma ${fmt(n)} pasos en total.`,
      current: s.totalSteps,
    })),
    ...ladder('pasos', '👟', [10000, 20000], (n) => ({
      id: `steps-day-${n}`,
      name: `${fmt(n)} pasos en un día`,
      desc: `Llega a ${fmt(n)} pasos en un solo día.`,
      current: s.bestSteps,
    })),

    ...ladder('estudio', '📚', [10, 50, 100, 250], (n) => ({
      id: `study-${n}`,
      name: `${n} horas de estudio`,
      desc: `Suma ${n} horas estudiadas.`,
      current: Math.floor(s.studyHours),
    })),

    ...ladder('fisico', '📸', [1, 10, 30], (n) => ({
      id: `weight-${n}`,
      name: n === 1 ? 'Primer pesaje' : `${n} registros de peso`,
      desc: n === 1 ? 'Registra tu peso por primera vez.' : `Registra tu peso ${n} veces.`,
      current: s.weightLogs,
    })),
  ]
}

export function isUnlocked(a) {
  return a.current >= a.target
}

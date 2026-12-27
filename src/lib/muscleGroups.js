// Diccionario de palabras clave (ejercicio -> grupo muscular). Se recorre en orden y gana la
// primera coincidencia, así que las entradas más específicas van primero.
const RULES = [
  { group: 'Hombros', keywords: ['press militar', 'press hombro', 'shoulder press', 'elevacion lateral', 'elevaciones laterales', 'lateral raise', 'press arnold', 'arnold press', 'pajaro', 'face pull'] },
  { group: 'Brazos', keywords: ['curl biceps', 'curl biceps', 'biceps curl', 'curl martillo', 'hammer curl', 'curl predicador', 'preacher curl', 'triceps', 'extension triceps', 'fondos', 'dips', 'jalon triceps', 'patada de triceps', 'kickback'] },
  { group: 'Pecho', keywords: ['press banca', 'bench press', 'press pecho', 'chest press', 'aperturas', 'fly', 'flye', 'press inclinado', 'incline press', 'pullover'] },
  { group: 'Espalda', keywords: ['dominadas', 'pull up', 'pullup', 'jalon', 'lat pulldown', 'remo', 'row', 'peso muerto', 'deadlift', 'hiperextension', 'back extension'] },
  { group: 'Gluteos', keywords: ['hip thrust', 'puente de gluteo', 'glute bridge', 'patada de gluteo', 'glute kickback'] },
  { group: 'Piernas', keywords: ['sentadilla', 'squat', 'prensa', 'leg press', 'zancada', 'lunge', 'extension cuadriceps', 'leg extension', 'curl femoral', 'leg curl', 'peso muerto rumano', 'gemelos', 'calf raise', 'abduccion', 'aduccion'] },
  { group: 'Abdomen', keywords: ['abdominales', 'crunch', 'plancha', 'plank', 'elevacion de piernas', 'leg raise', 'rueda abdominal', 'ab wheel'] },
]

export const MUSCLE_GROUPS = ['Pecho', 'Espalda', 'Hombros', 'Brazos', 'Abdomen', 'Piernas', 'Gluteos']

// Etiquetas cortas para chips compactos (ej. resumen del historial).
export const GROUP_SHORT_LABELS = {
  Pecho: 'Pecho',
  Espalda: 'Espalda',
  Hombros: 'Hombro',
  Brazos: 'Brazo',
  Abdomen: 'Abdomen',
  Piernas: 'Piernas',
  Gluteos: 'Glúteo',
}

function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita acentos
}

export function classifyExercise(exerciseName) {
  const normalized = normalize(exerciseName)
  for (const rule of RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      return rule.group
    }
  }
  return null // sin clasificar
}

// ───────────── Zonas musculares (mapa del cuerpo) ─────────────
// El mapa distingue zonas más finas que los grupos de arriba. Un ejercicio puede
// trabajar varias zonas (ej. la sentadilla: cuádriceps y glúteo). Se recorre en
// orden y gana la primera regla que coincide, así que las específicas van antes.

export const ZONES = [
  { id: 'HombroAnterior', label: 'Deltoides anterior' },
  { id: 'HombroLateral', label: 'Deltoides lateral' },
  { id: 'HombroPosterior', label: 'Deltoides posterior' },
  { id: 'PechoSuperior', label: 'Pecho superior' },
  { id: 'PechoInferior', label: 'Pecho inferior' },
  { id: 'Biceps', label: 'Bíceps' },
  { id: 'Triceps', label: 'Tríceps' },
  { id: 'Antebrazo', label: 'Antebrazo' },
  { id: 'Abdomen', label: 'Abdomen' },
  { id: 'Espalda', label: 'Espalda' },
  { id: 'Cuadriceps', label: 'Cuádriceps' },
  { id: 'Tibiales', label: 'Tibiales' },
  { id: 'Gluteo', label: 'Glúteo' },
  { id: 'Femoral', label: 'Femoral' },
  { id: 'Gemelos', label: 'Gemelos' },
]

const ZONE_RULES = [
  { zones: ['Antebrazo'], keywords: ['curl de muneca', 'wrist curl', 'reverse curl', 'curl inverso', 'farmer', 'paseo del granjero'] },
  { zones: ['Femoral', 'Gluteo'], keywords: ['peso muerto rumano', 'rumano', 'romanian', 'buenos dias', 'good morning'] },
  { zones: ['Femoral'], keywords: ['curl femoral', 'leg curl', 'hamstring', 'femoral'] },
  { zones: ['Gluteo'], keywords: ['hip thrust', 'puente de gluteo', 'glute bridge', 'patada de gluteo', 'glute kickback', 'gluteo', 'glute', 'abduccion'] },
  { zones: ['Gemelos'], keywords: ['gemelos', 'calf', 'pantorrilla', 'elevacion de talones'] },
  { zones: ['Tibiales'], keywords: ['tibial', 'elevacion de puntas', 'toe raise'] },
  { zones: ['HombroPosterior'], keywords: ['pajaro', 'face pull', 'reverse fly', 'rear delt', 'vuelos posteriores', 'elevaciones posteriores', 'aperturas posteriores', 'peck deck inverso', 'pec deck inverso'] },
  { zones: ['HombroLateral'], keywords: ['elevacion lateral', 'elevaciones laterales', 'lateral raise', 'remo al menton', 'upright row'] },
  { zones: ['HombroAnterior'], keywords: ['press militar', 'press hombro', 'shoulder press', 'press arnold', 'arnold press', 'overhead press', 'elevacion frontal', 'front raise'] },
  { zones: ['Triceps'], keywords: ['tricep', 'fondos', 'dips', 'press frances', 'skull', 'patada de triceps', 'kickback', 'agarre cerrado', 'close grip'] },
  { zones: ['Biceps'], keywords: ['bicep', 'curl'] },
  { zones: ['PechoSuperior'], keywords: ['inclinad', 'incline'] },
  { zones: ['PechoInferior'], keywords: ['declinad', 'decline', 'polea baja pecho', 'low cable fly'] },
  // El pecho medio no existe en el mapa: lo plano reparte entre superior e inferior.
  { zones: ['PechoSuperior', 'PechoInferior'], keywords: ['press banca', 'bench press', 'press pecho', 'chest press', 'aperturas', 'fly', 'flye', 'pec deck', 'peck deck', 'cruce de poleas', 'cable crossover', 'pullover', 'flexiones', 'push up', 'pushup'] },
  { zones: ['Espalda', 'Femoral', 'Gluteo'], keywords: ['peso muerto', 'deadlift'] },
  { zones: ['Espalda'], keywords: ['dominadas', 'pull up', 'pullup', 'jalon', 'lat pulldown', 'remo', 'row', 'hiperextension', 'back extension', 'trapecio', 'encogimientos', 'shrug'] },
  { zones: ['Cuadriceps', 'Gluteo'], keywords: ['sentadilla', 'squat', 'zancada', 'lunge', 'bulgara', 'step up'] },
  { zones: ['Cuadriceps'], keywords: ['prensa', 'leg press', 'extension cuadriceps', 'leg extension', 'hack', 'aduccion'] },
  { zones: ['Abdomen'], keywords: ['abdominales', 'crunch', 'plancha', 'plank', 'elevacion de piernas', 'leg raise', 'rueda abdominal', 'ab wheel'] },
]

export function classifyZones(exerciseName) {
  const normalized = normalize(exerciseName)
  for (const rule of ZONE_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) return rule.zones
  }
  return []
}

export function monthKeyOf(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// Cuenta VECES entrenadas por zona: entrenamientos distintos donde se trabajó
// (no series). `total` es de siempre; `month` solo del mes indicado (por
// defecto el actual), así los colores se reinician solos cada mes.
export function countZoneSessions(sets, month = monthKeyOf()) {
  const seen = { total: {}, month: {} }
  const total = Object.fromEntries(ZONES.map((z) => [z.id, 0]))
  const monthly = Object.fromEntries(ZONES.map((z) => [z.id, 0]))
  for (const s of sets ?? []) {
    const date = s.workouts?.date
    for (const zone of classifyZones(s.exercise_name)) {
      const key = `${zone}|${s.workout_id}`
      if (!seen.total[key]) {
        seen.total[key] = true
        total[zone] += 1
      }
      if (date?.startsWith(month) && !seen.month[key]) {
        seen.month[key] = true
        monthly[zone] += 1
      }
    }
  }
  return { total, month: monthly }
}

// Niveles del mes: 0 sin trabajar · 1 poco (1-3) · 2 medio (4-7) · 3 bastante (8+).
// El nivel 4 ("más trabajado") es solo para la zona que más veces se ha
// entrenado en el mes, aunque no llegue a 8.
export const LEVEL_LIMITS = { medium: 4, high: 8 }

export function zoneLevel(count, monthMax) {
  if (count <= 0) return 0
  if (count === monthMax) return 4
  if (count >= LEVEL_LIMITS.high) return 3
  if (count >= LEVEL_LIMITS.medium) return 2
  return 1
}

// Colores bien separados entre sí (no tonos del mismo morado) para que se
// distingan de un vistazo. Sin trabajar: gris neutro.
export const LEVEL_COLORS = ['#475569', '#38bdf8', '#22c55e', '#f97316', '#d946ef']
export const LEVEL_LABELS = [
  'Sin trabajar',
  'Poco (1-3)',
  'Medio (4-7)',
  'Bastante (8 o más)',
  'El más trabajado del mes',
]

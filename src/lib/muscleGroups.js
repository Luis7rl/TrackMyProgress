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
// El mapa distingue zonas más finas que los grupos de arriba. Cada ejercicio tiene
// zonas PRINCIPALES (cuentan 1 por entrenamiento) y SECUNDARIAS (cuentan 0,5): el
// tríceps en un press banca, el antebrazo en una dominada... Se recorre en orden y
// gana la primera regla que coincide, así que las específicas van antes.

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
  { zones: ['Femoral', 'Gluteo'], secondary: ['Espalda', 'Antebrazo'], keywords: ['peso muerto rumano', 'rumano', 'romanian', 'buenos dias', 'good morning'] },
  { zones: ['Femoral'], secondary: ['Gemelos'], keywords: ['curl femoral', 'leg curl', 'hamstring', 'femoral'] },
  { zones: ['Gluteo'], secondary: ['Femoral'], keywords: ['hip thrust', 'puente de gluteo', 'glute bridge', 'patada de gluteo', 'glute kickback', 'gluteo', 'glute', 'abduccion'] },
  { zones: ['Gemelos'], keywords: ['gemelos', 'calf', 'pantorrilla', 'elevacion de talones'] },
  { zones: ['Tibiales'], keywords: ['tibial', 'elevacion de puntas', 'toe raise'] },
  { zones: ['HombroPosterior'], secondary: ['Espalda'], keywords: ['pajaro', 'face pull', 'reverse fly', 'rear delt', 'vuelos posteriores', 'elevaciones posteriores', 'aperturas posteriores', 'peck deck inverso', 'pec deck inverso'] },
  { zones: ['HombroLateral'], keywords: ['elevacion lateral', 'elevaciones laterales', 'lateral raise'] },
  { zones: ['HombroLateral'], secondary: ['Espalda', 'Biceps'], keywords: ['remo al menton', 'upright row'] },
  { zones: ['HombroAnterior'], secondary: ['Triceps', 'HombroLateral'], keywords: ['press militar', 'press hombro', 'shoulder press', 'press arnold', 'arnold press', 'overhead press'] },
  { zones: ['HombroAnterior'], secondary: ['PechoSuperior'], keywords: ['elevacion frontal', 'front raise'] },
  { zones: ['Triceps'], secondary: ['PechoInferior', 'HombroAnterior'], keywords: ['fondos', 'dips', 'agarre cerrado', 'close grip'] },
  { zones: ['Triceps'], keywords: ['tricep', 'press frances', 'skull', 'patada de triceps', 'kickback'] },
  { zones: ['Biceps'], secondary: ['Antebrazo'], keywords: ['bicep', 'curl'] },
  { zones: ['PechoSuperior'], secondary: ['Triceps', 'HombroAnterior'], keywords: ['inclinad', 'incline'] },
  { zones: ['PechoInferior'], secondary: ['Triceps', 'HombroAnterior'], keywords: ['declinad', 'decline', 'polea baja pecho', 'low cable fly'] },
  // El pecho medio no existe en el mapa: lo plano reparte entre superior e inferior.
  { zones: ['PechoSuperior', 'PechoInferior'], secondary: ['Triceps', 'HombroAnterior'], keywords: ['press banca', 'bench press', 'press pecho', 'chest press', 'flexiones', 'push up', 'pushup'] },
  { zones: ['PechoSuperior', 'PechoInferior'], secondary: ['HombroAnterior'], keywords: ['aperturas', 'fly', 'flye', 'pec deck', 'peck deck', 'cruce de poleas', 'cable crossover'] },
  { zones: ['PechoSuperior', 'PechoInferior'], secondary: ['Espalda'], keywords: ['pullover'] },
  { zones: ['Espalda', 'Femoral', 'Gluteo'], secondary: ['Antebrazo'], keywords: ['peso muerto', 'deadlift'] },
  { zones: ['Espalda'], secondary: ['Biceps', 'Antebrazo'], keywords: ['dominadas', 'pull up', 'pullup', 'jalon', 'lat pulldown'] },
  { zones: ['Espalda'], secondary: ['Biceps', 'Antebrazo', 'HombroPosterior'], keywords: ['remo', 'row'] },
  { zones: ['Espalda'], secondary: ['Gluteo', 'Femoral'], keywords: ['hiperextension', 'back extension'] },
  { zones: ['Espalda'], secondary: ['Antebrazo'], keywords: ['trapecio', 'encogimientos', 'shrug'] },
  { zones: ['Cuadriceps', 'Gluteo'], secondary: ['Femoral'], keywords: ['sentadilla', 'squat', 'bulgara'] },
  { zones: ['Cuadriceps', 'Gluteo'], secondary: ['Femoral', 'Gemelos'], keywords: ['zancada', 'lunge', 'step up'] },
  { zones: ['Cuadriceps'], secondary: ['Gluteo'], keywords: ['prensa', 'leg press', 'hack'] },
  { zones: ['Cuadriceps'], keywords: ['extension cuadriceps', 'leg extension', 'aduccion'] },
  { zones: ['Abdomen'], keywords: ['abdominales', 'crunch', 'plancha', 'plank', 'elevacion de piernas', 'leg raise', 'rueda abdominal', 'ab wheel'] },
]

// Devuelve { primary, secondary } (listas de ids de zona).
export function classifyZones(exerciseName) {
  const normalized = normalize(exerciseName)
  for (const rule of ZONE_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      return { primary: rule.zones, secondary: rule.secondary ?? [] }
    }
  }
  return { primary: [], secondary: [] }
}

export const SECONDARY_WEIGHT = 0.5

export function monthKeyOf(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// Cuenta VECES entrenadas por zona (no series): por cada entrenamiento, una zona
// suma 1 si algún ejercicio la trabaja como principal, o 0,5 si solo entra como
// secundaria. Una zona cuenta una sola vez por entrenamiento (el valor más alto).
// `total` es de siempre; `month` solo del mes indicado (por defecto el actual),
// así los colores se reinician solos cada mes.
export function countZoneSessions(sets, month = monthKeyOf()) {
  const best = new Map() // `zona|entrenamiento` -> { weight, inMonth }
  const bump = (zone, s, weight) => {
    const key = `${zone}|${s.workout_id}`
    const current = best.get(key)
    if (!current || weight > current.weight) {
      best.set(key, { zone, weight, inMonth: !!s.workouts?.date?.startsWith(month) })
    }
  }
  for (const s of sets ?? []) {
    const { primary, secondary } = classifyZones(s.exercise_name)
    primary.forEach((zone) => bump(zone, s, 1))
    secondary.forEach((zone) => bump(zone, s, SECONDARY_WEIGHT))
  }
  const total = Object.fromEntries(ZONES.map((z) => [z.id, 0]))
  const monthly = Object.fromEntries(ZONES.map((z) => [z.id, 0]))
  for (const { zone, weight, inMonth } of best.values()) {
    total[zone] += weight
    if (inMonth) monthly[zone] += weight
  }
  return { total, month: monthly }
}

// Niveles del mes: 0 sin trabajar · 1 poco (menos de 4) · 2 medio (4 a 7,5) · 3 bastante (8+).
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
  'Poco (menos de 4)',
  'Medio (4 a 7,5)',
  'Bastante (8 o más)',
  'El más trabajado del mes',
]

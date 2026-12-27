// Cada logro tiene un valor actual y una meta: está desbloqueado cuando
// current >= target. `module` es la sección de la app de la que depende, para
// ocultar los logros de secciones que el usuario tiene desactivadas
// (null = no depende de ninguna). `adminOnly`: solo en la cuenta con Recompensas.

export const ACHIEVEMENT_GROUPS = [
  { key: 'constancia', label: 'Constancia', icon: '🔥', module: 'gimnasio' },
  { key: 'entrenos', label: 'Entrenamientos', icon: '🏋️', module: 'gimnasio' },
  { key: 'records', label: 'Récords de gimnasio', icon: '🏆', module: 'gimnasio' },
  { key: 'carrera', label: 'Carrera', icon: '🏃', module: 'carrera' },
  { key: 'pasos', label: 'Pasos', icon: '👟', module: 'pasos' },
  { key: 'estudio', label: 'Estudio', icon: '📚', module: 'estudio' },
  { key: 'dieta', label: 'Dieta', icon: '🍎', module: 'dieta' },
  { key: 'fisico', label: 'Físico', icon: '📸', module: 'fisico' },
  { key: 'retos', label: 'Retos del mes', icon: '📅', module: null },
  { key: 'nivel', label: 'Nivel de perfil', icon: '🎖️', module: null },
  { key: 'recompensas', label: 'Puntos y recompensas', icon: '⭐', module: null, adminOnly: true },
]

// Nivel de dificultad: de menos a más. El color da el estilo de cada tarjeta.
export const TIERS = [
  { key: 'bronce', label: 'Bronce', color: '#cd7f32' },
  { key: 'plata', label: 'Plata', color: '#cbd5e1' },
  { key: 'oro', label: 'Oro', color: '#facc15' },
  { key: 'platino', label: 'Platino', color: '#2dd4bf' },
  { key: 'diamante', label: 'Diamante', color: '#60a5fa' },
  { key: 'leyenda', label: 'Leyenda', color: '#d946ef' },
]

const fmt = (n) => n.toLocaleString('es-ES')

// Reparte los escalones entre los 6 niveles: el primero es bronce y el último,
// siempre leyenda.
function tierFor(i, n) {
  if (n <= 1) return 0
  return i === n - 1 ? TIERS.length - 1 : Math.floor((i * TIERS.length) / n)
}

// steps: [[meta, nombre], ...] de más fácil a más difícil.
function ladder({ group, icon, key, current, steps, desc }) {
  return steps.map(([target, name], i) => ({
    id: `${key}-${target}`,
    group,
    icon,
    name,
    desc: desc(target),
    target,
    current,
    tier: tierFor(i, steps.length),
  }))
}

export function buildAchievements(s) {
  return [
    // ── Constancia ──
    ...ladder({
      group: 'constancia', icon: '🔥', key: 'streak', current: s.bestStreak,
      desc: (n) => `Entrena al menos una vez a la semana durante ${n} semanas seguidas.`,
      steps: [
        [2, 'Calentando motores'], [4, 'El hábito arranca'], [8, 'Dos meses de hierro'], [12, 'Trimestre imparable'],
        [26, 'Medio año sin fallar'], [52, 'Un año entero'], [78, 'Año y medio de acero'], [104, 'Dos años: leyenda viva'],
      ],
    }),
    ...ladder({
      group: 'constancia', icon: '🎯', key: 'perfect', current: s.perfectWeeks,
      desc: (n) => (n === 1 ? 'Cumple tu objetivo semanal de entrenos en una semana.' : `Cumple tu objetivo semanal de entrenos en ${n} semanas (no hace falta que sean seguidas).`),
      steps: [
        [1, 'Semana redonda'], [4, 'Mes perfecto'], [12, 'Trimestre de oro'], [26, 'Medio año de precisión'],
        [52, 'Año perfecto'], [104, 'Dos años sin concesiones'],
      ],
    }),

    ...ladder({
      group: 'constancia', icon: '🗓️', key: 'activeweeks', current: s.activeWeeks,
      desc: (n) => `Entrena en ${n} semanas distintas (no hace falta que sean seguidas).`,
      steps: [
        [10, 'Diez semanas en pie'], [25, 'Seis meses a ratos'], [50, 'Un año a trozos'], [100, 'Dos años de gimnasio'],
        [200, 'Cuatro años de hierro'], [400, 'Ocho años: veterano de guerra'],
      ],
    }),

    // ── Entrenamientos ──
    ...ladder({
      group: 'entrenos', icon: '🏋️', key: 'workouts', current: s.workouts,
      desc: (n) => (n === 1 ? 'Registra tu primer entrenamiento.' : `Registra ${fmt(n)} entrenamientos.`),
      steps: [
        [1, 'Primer paso'], [10, 'Le vas cogiendo el gusto'], [25, 'Esto va en serio'], [50, 'Ya eres de la casa'],
        [100, 'Centurión'], [250, 'Doscientos cincuenta soles'], [500, 'Medio millar de sudor'], [1000, 'Mil batallas'],
      ],
    }),
    ...ladder({
      group: 'entrenos', icon: '🔩', key: 'sets', current: s.sets,
      desc: (n) => `Registra ${fmt(n)} series en total.`,
      steps: [
        [100, 'Cien series'], [500, 'Calentamiento largo'], [1000, 'Mil series'], [2500, 'Obrero del hierro'],
        [5000, 'Cinco mil series'], [10000, 'Diez mil series: maquinaria'],
      ],
    }),
    ...ladder({
      group: 'entrenos', icon: '🚛', key: 'volume', current: s.volumeTons,
      desc: (n) => `Levanta ${fmt(n)} toneladas en total (peso × repeticiones de todas tus series).`,
      steps: [
        [10, 'Una furgoneta'], [50, 'Un camión grande'], [100, 'Una ballena azul'], [250, 'Un avión gigante'],
        [500, 'Un tren entero'], [1000, 'Un barco de carga'], [2500, 'Una montaña pequeña'],
      ],
    }),
    ...ladder({
      group: 'entrenos', icon: '🧭', key: 'exercises', current: s.exercises,
      desc: (n) => `Prueba ${n} ejercicios distintos.`,
      steps: [[5, 'Curioso'], [10, 'Explorador'], [20, 'Polivalente'], [35, 'Enciclopedia del gimnasio'], [50, 'Maestro del catálogo']],
    }),

    ...ladder({
      group: 'entrenos', icon: '🔁', key: 'reps', current: s.totalReps,
      desc: (n) => `Suma ${fmt(n)} repeticiones en total.`,
      steps: [
        [1000, 'Mil repeticiones'], [5000, 'Cinco mil repeticiones'], [10000, 'Diez mil repeticiones'], [25000, 'Veinticinco mil'],
        [50000, 'Cincuenta mil'], [100000, 'Cien mil: una máquina'],
      ],
    }),
    ...ladder({
      group: 'entrenos', icon: '💪', key: 'maxweight', current: s.maxWeight,
      desc: (n) => `Mueve ${n} kg o más en una sola serie.`,
      steps: [[40, 'Cuarenta kilos'], [60, 'Sesenta kilos'], [100, 'Cien kilos'], [140, 'Ciento cuarenta'], [180, 'Ciento ochenta'], [220, 'Doscientos veinte: bestia']],
    }),
    ...ladder({
      group: 'entrenos', icon: '🥵', key: 'setsworkout', current: s.maxSetsInWorkout,
      desc: (n) => `Haz ${n} series en un solo entrenamiento.`,
      steps: [[15, 'Sesión larga'], [20, 'Sesión de veinte'], [25, 'Sin descanso'], [30, 'Maratón de hierro'], [40, 'Cuarenta series: no es humano']],
    }),
    ...ladder({
      group: 'entrenos', icon: '📆', key: 'bestmonthw', current: s.bestMonthWorkouts,
      desc: (n) => `Haz ${n} entrenamientos en un mismo mes.`,
      steps: [[8, 'Mes activo'], [12, 'Mes de tres a la semana'], [16, 'Cuatro a la semana'], [20, 'Mes de campeón'], [24, 'Casi a diario'], [28, 'Un mes sin parar']],
    }),

    // ── Récords de gimnasio ──
    ...ladder({
      group: 'records', icon: '🏆', key: 'records', current: s.records,
      desc: (n) => (n === 1 ? 'Bate un récord personal en un ejercicio.' : `Bate ${n} récords personales.`),
      steps: [
        [1, 'Primer récord'], [10, 'Rompemarcas'], [25, 'Cazarrécords'], [50, 'Superación constante'],
        [100, 'Sin techo'], [250, 'Leyenda del hierro'], [500, 'Imparable'],
      ],
    }),

    // ── Carrera ──
    ...ladder({
      group: 'carrera', icon: '👟', key: 'km', current: s.km,
      desc: (n) => `Suma ${fmt(n)} km entre todas tus carreras.`,
      steps: [
        [10, 'Primeros kilómetros'], [25, 'Pillando ritmo'], [50, 'Cincuenta kilómetros'], [100, 'Cien kilómetros'],
        [250, 'Doscientos cincuenta'], [500, 'Quinientos kilómetros'], [1000, 'Mil kilómetros'], [2500, 'De costa a costa'],
      ],
    }),
    ...ladder({
      group: 'carrera', icon: '📏', key: 'longrun', current: s.longestRun,
      desc: (n) => `Corre ${fmt(n)} km seguidos en una sola salida.`,
      steps: [[5, 'Primer 5K'], [10, 'Diez kilómetros'], [15, 'Quince kilómetros'], [21.1, 'Media maratón'], [30, 'Ultra: 30 km'], [42.2, 'Maratón']],
    }),
    ...ladder({
      group: 'carrera', icon: '🏃', key: 'runs', current: s.runs,
      desc: (n) => `Registra ${n} salidas a correr.`,
      steps: [[10, 'Corredor novato'], [25, 'Corredor habitual'], [50, 'Cincuenta salidas'], [100, 'Cien salidas'], [250, 'Alma de corredor']],
    }),
    ...ladder({
      group: 'carrera', icon: '⚡', key: 'runrecords', current: s.runRecords,
      desc: (n) => (n === 1 ? 'Bate un récord de carrera (distancia o ritmo).' : `Bate ${n} récords de carrera (distancia o ritmo).`),
      steps: [[1, 'Más rápido que ayer'], [5, 'Rompe-ritmos'], [15, 'Mejora continua'], [30, 'Gacela'], [60, 'Sin freno']],
    }),

    ...ladder({
      group: 'carrera', icon: '🗺️', key: 'bestmonthkm', current: s.bestMonthKm,
      desc: (n) => `Corre ${n} km en un mismo mes.`,
      steps: [[25, 'Mes de rodaje'], [50, 'Medio centenar'], [100, 'Cien km en un mes'], [150, 'Mes de maratoniano'], [200, 'Doscientos en un mes'], [300, 'Trescientos: ultrafondista']],
    }),

    // ── Pasos ──
    ...ladder({
      group: 'pasos', icon: '👣', key: 'steps', current: s.totalSteps,
      desc: (n) => `Suma ${fmt(n)} pasos en total.`,
      steps: [
        [100000, 'Cien mil pasos'], [500000, 'Medio millón'], [1000000, 'Un millón de pasos'], [2500000, 'Dos millones y medio'],
        [5000000, 'Cinco millones'], [10000000, 'Diez millones'], [20000000, 'Veinte millones'],
      ],
    }),
    ...ladder({
      group: 'pasos', icon: '🥾', key: 'stepsday', current: s.bestSteps,
      desc: (n) => `Llega a ${fmt(n)} pasos en un solo día.`,
      steps: [[10000, 'Diez mil de golpe'], [15000, 'Quince mil'], [20000, 'Veinte mil'], [30000, 'Caminante'], [40000, 'Peregrino']],
    }),
    ...ladder({
      group: 'pasos', icon: '📅', key: 'stepsdays', current: s.activeStepDays,
      desc: (n) => `Supera los 10.000 pasos en ${n} días.`,
      steps: [[10, 'Diez días activos'], [30, 'Un mes caminando'], [100, 'Cien días de diez mil'], [250, 'Doscientos cincuenta días'], [500, 'Quinientos días: incansable']],
    }),

    ...ladder({
      group: 'pasos', icon: '🌍', key: 'bestmonthsteps', current: s.bestMonthSteps,
      desc: (n) => `Suma ${fmt(n)} pasos en un mismo mes.`,
      steps: [[200000, 'Mes andarín'], [300000, 'Trescientos mil'], [400000, 'Cuatrocientos mil'], [500000, 'Medio millón en un mes'], [750000, 'Setecientos cincuenta mil'], [1000000, 'Un millón en un mes']],
    }),

    // ── Estudio ──
    ...ladder({
      group: 'estudio', icon: '📚', key: 'study', current: s.studyHours,
      desc: (n) => `Suma ${fmt(n)} horas estudiadas.`,
      steps: [
        [10, 'Primeras horas'], [25, 'Hábito de estudio'], [50, 'Cincuenta horas'], [100, 'Cien horas'],
        [250, 'Doscientas cincuenta'], [500, 'Quinientas horas'], [1000, 'Mil horas: maestría'],
      ],
    }),

    ...ladder({
      group: 'estudio', icon: '🧠', key: 'studyday', current: s.bestStudyDay,
      desc: (n) => `Estudia ${n} horas en un solo día.`,
      steps: [[2, 'Dos horas seguidas'], [4, 'Media jornada'], [6, 'Jornada de estudio'], [8, 'Ocho horas'], [10, 'Diez horas: modo biblioteca']],
    }),

    // ── Dieta ──
    ...ladder({
      group: 'dieta', icon: '🍎', key: 'diet', current: s.dietDays,
      desc: (n) => `Registra tu dieta ${n} días.`,
      steps: [[7, 'Una semana apuntando'], [30, 'Un mes de registro'], [100, 'Cien días'], [250, 'Mucho registro'], [365, 'Un año contando']],
    }),

    ...ladder({
      group: 'dieta', icon: '🥗', key: 'dietstreak', current: s.bestDietStreak,
      desc: (n) => `Cumple tu meta de calorías ${n} días seguidos.`,
      steps: [
        [3, 'Tres días a raya'], [7, 'Semana de disciplina'], [14, 'Quincena limpia'], [30, 'Un mes de dieta'],
        [60, 'Dos meses sin fallar'], [100, 'Cien días de disciplina'], [180, 'Medio año a dieta'], [365, 'Un año de hierro en la mesa'],
      ],
    }),
    ...ladder({
      group: 'dieta', icon: '✅', key: 'dietontarget', current: s.dietOnTarget,
      desc: (n) => `Cumple tu meta de calorías en ${n} días (no hace falta que sean seguidos).`,
      steps: [[10, 'Diez días en meta'], [30, 'Treinta días en meta'], [100, 'Cien días en meta'], [250, 'Doscientos cincuenta'], [500, 'Quinientos días en meta'], [1000, 'Mil días: autocontrol absoluto']],
    }),

    // ── Físico ──
    ...ladder({
      group: 'fisico', icon: '⚖️', key: 'weight', current: s.weightLogs,
      desc: (n) => (n === 1 ? 'Registra tu peso por primera vez.' : `Registra tu peso ${n} veces.`),
      steps: [[1, 'Primer pesaje'], [10, 'Diez pesajes'], [30, 'Treinta pesajes'], [100, 'Cien pesajes'], [250, 'Constancia de báscula']],
    }),
    ...ladder({
      group: 'fisico', icon: '📉', key: 'weightchange', current: s.weightChange,
      desc: (n) => `Cambia tu peso ${n} kg respecto al primer registro.`,
      steps: [[1, 'Primer kilo'], [3, 'Tres kilos'], [5, 'Cinco kilos'], [10, 'Diez kilos'], [15, 'Quince kilos'], [20, 'Veinte kilos: otra persona']],
    }),
    {
      id: 'weight-goal',
      group: 'fisico',
      icon: '🎯',
      name: 'Objetivo cumplido',
      desc: 'Alcanza tu objetivo de peso.',
      target: 1,
      current: s.weightGoalReached ? 1 : 0,
      tier: 4,
    },

    // ── Retos del mes ──
    ...ladder({
      group: 'retos', icon: '📅', key: 'challenges', current: s.challengesDone,
      desc: (n) => (n === 1 ? 'Completa un reto del mes.' : `Completa ${n} retos del mes en total.`),
      steps: [[1, 'Primer reto'], [5, 'Cinco retos'], [15, 'Quince retos'], [30, 'Treinta retos'], [60, 'Sesenta retos'], [120, 'Ciento veinte retos'], [250, 'Doscientos cincuenta: adicto a los retos']],
    }),
    ...ladder({
      group: 'retos', icon: '🌟', key: 'roundmonths', current: s.roundMonths,
      desc: (n) => (n === 1 ? 'Completa 5 o más retos en un mismo mes.' : `Completa 5 o más retos en ${n} meses distintos.`),
      steps: [[1, 'Mes redondo'], [3, 'Tres meses redondos'], [6, 'Medio año redondo'], [12, 'Un año de meses redondos'], [24, 'Dos años redondos']],
    }),

    // ── Nivel de perfil ──
    ...ladder({
      group: 'nivel', icon: '🎖️', key: 'level', current: s.level ?? 0,
      desc: (n) => `Alcanza el nivel ${n} de perfil.`,
      steps: [
        [5, 'Nivel 5'], [10, 'Nivel 10'], [20, 'Nivel 20'], [30, 'Nivel 30'], [50, 'Nivel 50'], [75, 'Nivel 75'],
        [100, 'Nivel 100'], [150, 'Nivel 150'], [250, 'Nivel 250'], [500, 'Nivel 500'], [1000, 'Nivel 1000: el techo'],
      ],
    }),

    // ── Puntos y recompensas (solo cuenta admin) ──
    ...ladder({
      group: 'recompensas', icon: '⭐', key: 'points', current: s.points,
      desc: (n) => `Gana ${fmt(n)} puntos en total.`,
      steps: [
        [100, 'Cien puntos'], [500, 'Quinientos'], [1000, 'Mil puntos'], [2500, 'Dos mil quinientos'],
        [5000, 'Cinco mil'], [10000, 'Diez mil'], [25000, 'Veinticinco mil'], [50000, 'Cincuenta mil: millonario de esfuerzo'],
      ],
    }),
    ...ladder({
      group: 'recompensas', icon: '🎁', key: 'redeems', current: s.redemptions,
      desc: (n) => (n === 1 ? 'Canjea tu primera recompensa.' : `Canjea ${n} recompensas.`),
      steps: [[1, 'Primer premio'], [5, 'Cinco premios'], [10, 'Diez premios'], [25, 'Veinticinco'], [50, 'Cincuenta: te lo has ganado']],
    }),
  ]
}

export function isUnlocked(a) {
  return a.current >= a.target
}

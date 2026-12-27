// Formas del muñeco de "Grupos musculares trabajados" (viewBox 0 0 120 300).
// Cada músculo se define solo para el lado izquierdo (x < 60) y se refleja
// para el derecho, así el dibujo es simétrico sin duplicar coordenadas.
// `zone` son los ids de ZONES (src/lib/muscleGroups.js).

// Silueta de fondo (cabeza, cuello, tronco, manos y pies), igual en ambas vistas.
export const BODY_BASE = [
  { tag: 'ellipse', props: { cx: 60, cy: 21, rx: 12.5, ry: 15 } },
  { tag: 'path', props: { d: 'M54,34 L66,34 L67,48 L53,48 Z' } },
  { tag: 'path', props: { d: 'M40,48 C33,70 35,100 40,126 L42,142 L78,142 L80,126 C85,100 87,70 80,48 Z' } },
  { tag: 'ellipse', props: { cx: 13, cy: 170, rx: 5.5, ry: 8 } },
  { tag: 'ellipse', props: { cx: 107, cy: 170, rx: 5.5, ry: 8 } },
  { tag: 'ellipse', props: { cx: 47, cy: 271, rx: 8, ry: 5 } },
  { tag: 'ellipse', props: { cx: 73, cy: 271, rx: 8, ry: 5 } },
]

// Cara: solo en la vista frontal, para distinguir delante de detrás.
export const FACE = [
  { tag: 'circle', props: { cx: 55.5, cy: 18.5, r: 1.8, fill: '#e2e8f0' } },
  { tag: 'circle', props: { cx: 64.5, cy: 18.5, r: 1.8, fill: '#e2e8f0' } },
  { tag: 'path', props: { d: 'M54.5,25.5 Q60,30.5 65.5,25.5', fill: 'none', stroke: '#e2e8f0', strokeWidth: 1.6, strokeLinecap: 'round' } },
]

// Hombro: el deltoides se parte en tres. Por delante se ven anterior y lateral;
// por detrás, posterior y lateral. El lateral es el mismo trazado en ambas vistas.
const DELT_LATERAL = 'M33,45.5 C28,45.5 24,50 22,57 C20,66 22,74 26,78 L30,76 C33,68 34,56 33,45.5 Z'
const DELT_INNER = 'M44,46 C40,45 36,45 33,45.5 C34,56 33,68 30,76 C36,72 40,63 43,54 Z'

// Brazo: parte de arriba (bíceps / tríceps) y antebrazo.
const UPPER_ARM = 'M22,74 C19,86 17,104 17,116 L29,118 C31,104 33,88 31,76 Z'
const FOREARM = 'M17,117 C14,130 12,146 11,162 L18,164 C22,148 26,132 29,119 Z'

const QUAD = 'M60,134 C47,134 39,142 38,156 C37,172 38,188 40,200 L58,200 C60,182 61,160 60,134 Z'
const HAMSTRING = 'M60,146 C48,146 40,152 39,164 C38,178 39,190 40,200 L58,200 C60,184 61,164 60,146 Z'
const LOWER_LEG = 'M41,204 C38,222 40,244 44,264 L54,264 C58,244 59,222 57,204 Z'

export const FRONT_MUSCLES = [
  { zone: 'HombroLateral', d: DELT_LATERAL },
  { zone: 'HombroAnterior', d: DELT_INNER },
  { zone: 'PechoSuperior', d: 'M60,50 L45,49 C41,54 40,58 40,62 C48,64 54,64 60,62 Z' },
  { zone: 'PechoInferior', d: 'M40,62 C39,66 40,70 41,73 C47,80 54,80 60,77 L60,62 C54,64 48,64 40,62 Z' },
  { zone: 'Biceps', d: UPPER_ARM },
  { zone: 'Antebrazo', d: FOREARM },
  { zone: 'Abdomen', d: 'M45,82 C50,85 55,85 60,84 L60,130 C52,132 46,128 44,118 C42,106 43,92 45,82 Z' },
  { zone: 'Cuadriceps', d: QUAD },
  { zone: 'Tibiales', d: LOWER_LEG },
]

export const BACK_MUSCLES = [
  { zone: 'HombroLateral', d: DELT_LATERAL },
  { zone: 'HombroPosterior', d: DELT_INNER },
  { zone: 'Espalda', d: 'M60,44 C52,44 45,46 41,51 C37,62 37,78 41,93 C45,105 51,113 60,115 Z' },
  { zone: 'Triceps', d: UPPER_ARM },
  { zone: 'Antebrazo', d: FOREARM },
  { zone: 'Gluteo', d: 'M60,118 C51,116 41,120 40,130 C40,140 48,146 60,144 Z' },
  { zone: 'Femoral', d: HAMSTRING },
  { zone: 'Gemelos', d: LOWER_LEG },
]

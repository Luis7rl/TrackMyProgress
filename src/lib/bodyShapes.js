// Formas del muñeco de "Grupos musculares trabajados" (viewBox 0 0 120 300).
// Cada músculo se define solo para el lado izquierdo (x < 60) y se refleja
// para el derecho, así el dibujo es simétrico sin duplicar coordenadas.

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

const DELTOID = 'M44,46 C35,44 25,47 22,57 C20,66 22,74 26,78 C33,72 39,63 43,54 Z'
const ARM =
  'M22,74 C19,86 17,104 17,116 C14,130 12,146 11,162 L18,164 C22,148 26,132 29,118 C31,104 33,88 31,76 Z'
const QUAD = 'M60,134 C47,134 39,142 38,156 C37,172 38,188 40,200 L58,200 C60,182 61,160 60,134 Z'
const HAMSTRING = 'M60,146 C48,146 40,152 39,164 C38,178 39,190 40,200 L58,200 C60,184 61,164 60,146 Z'
const CALF = 'M41,204 C38,222 40,244 44,264 L54,264 C58,244 59,222 57,204 Z'

// Cada entrada: grupo muscular + trazado del lado izquierdo (se refleja solo).
export const FRONT_MUSCLES = [
  { group: 'Hombros', d: DELTOID },
  { group: 'Pecho', d: 'M60,50 L45,49 C40,55 39,64 41,73 C47,80 54,80 60,77 Z' },
  { group: 'Brazos', d: ARM },
  { group: 'Abdomen', d: 'M45,82 C50,85 55,85 60,84 L60,130 C52,132 46,128 44,118 C42,106 43,92 45,82 Z' },
  { group: 'Piernas', d: QUAD },
  { group: 'Piernas', d: CALF },
]

export const BACK_MUSCLES = [
  { group: 'Hombros', d: DELTOID },
  { group: 'Espalda', d: 'M60,44 C52,44 45,46 41,51 C37,62 37,78 41,93 C45,105 51,113 60,115 Z' },
  { group: 'Brazos', d: ARM },
  { group: 'Gluteos', d: 'M60,118 C51,116 41,120 40,130 C40,140 48,146 60,144 Z' },
  { group: 'Piernas', d: HAMSTRING },
  { group: 'Piernas', d: CALF },
]

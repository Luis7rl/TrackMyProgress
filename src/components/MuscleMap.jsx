import { BACK_MUSCLES, BODY_BASE, FACE, FRONT_MUSCLES } from '../lib/bodyShapes'
import { LEVEL_COLORS, LEVEL_LABELS, ZONES, zoneLevel } from '../lib/muscleGroups'

const BODY_COLOR = '#334155'
const OUTLINE = '#94a3b8'
const MIRROR = 'translate(120 0) scale(-1 1)'
const ZONE_LABEL = Object.fromEntries(ZONES.map((z) => [z.id, z.label]))

// Los secundarios cuentan 0,5: se muestran sin decimales si es entero (3) y con coma si no (2,5).
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toLocaleString('es-ES', { minimumFractionDigits: 1 }))

// Color del número de "Total": vistoso y distinto de los 5 colores de nivel.
const TOTAL_COLOR = '#facc15'
// Texto de cada nivel sobre su color de fondo (gris y fucsia llevan letra blanca).
const LEVEL_TEXT = ['#ffffff', '#020617', '#020617', '#020617', '#ffffff']

const monthName = () => new Date().toLocaleDateString('es-ES', { month: 'long' })

function Muscle({ zone, d, counts, monthMax }) {
  const level = zoneLevel(counts.month[zone], monthMax)
  const title = `${ZONE_LABEL[zone]}: ${fmt(counts.month[zone])} este mes · ${fmt(counts.total[zone])} en total`
  // El mismo trazado dos veces: el lado izquierdo y su reflejo para el derecho.
  return [undefined, MIRROR].map((transform) => (
    <path
      key={transform ?? 'left'}
      d={d}
      transform={transform}
      fill={LEVEL_COLORS[level]}
      stroke={OUTLINE}
      strokeWidth="0.8"
      strokeLinejoin="round"
    >
      <title>{title}</title>
    </path>
  ))
}

function Body({ muscles, face, counts, monthMax }) {
  return (
    <svg viewBox="0 0 120 300" className="w-full max-w-[140px]" role="img">
      {BODY_BASE.map(({ tag: Tag, props }, i) => (
        <Tag key={i} {...props} fill={BODY_COLOR} />
      ))}
      {face && FACE.map(({ tag: Tag, props }, i) => <Tag key={`f${i}`} {...props} />)}
      {muscles.map((m, i) => (
        <Muscle key={i} zone={m.zone} d={m.d} counts={counts} monthMax={monthMax} />
      ))}
    </svg>
  )
}

// counts = { total: {zona: veces}, month: {zona: veces este mes} }
export default function MuscleMap({ counts }) {
  const monthMax = Math.max(0, ...Object.values(counts.month))
  // Lo más trabajado este mes arriba; a igualdad, por total y luego por orden anatómico.
  const rows = ZONES.map((z, i) => ({ ...z, i, level: zoneLevel(counts.month[z.id], monthMax) })).sort(
    (x, y) => counts.month[y.id] - counts.month[x.id] || counts.total[y.id] - counts.total[x.id] || x.i - y.i,
  )

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">
      <p className="text-sm font-medium text-white">Grupos musculares trabajados</p>
      <p className="mb-4 text-xs text-slate-300">
        Colores de <span className="capitalize">{monthName()}</span>: se reinician cada mes.
      </p>
      <div className="flex justify-center gap-8">
        <div className="flex flex-col items-center gap-1">
          <Body muscles={FRONT_MUSCLES} face counts={counts} monthMax={monthMax} />
          <span className="text-xs text-white">Frontal</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Body muscles={BACK_MUSCLES} counts={counts} monthMax={monthMax} />
          <span className="text-xs text-white">Trasera</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
        {LEVEL_LABELS.map((label, level) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: LEVEL_COLORS[level] }} />
            <span className="text-xs text-white">{label}</span>
          </div>
        ))}
      </div>

      <p className="mt-5 text-sm font-medium text-white">Veces entrenado</p>
      <p className="mb-3 text-xs text-slate-300">
        Lo que se trabaja de forma secundaria (el tríceps en un press banca, el antebrazo en una dominada) cuenta como
        medio entrenamiento.
      </p>

      <div className="mb-1 flex items-center gap-3 px-2 text-xs font-medium">
        <span className="flex-1 text-slate-300">Zona</span>
        <span className="w-16 text-center text-white">Este mes</span>
        <span className="w-12 text-center" style={{ color: TOTAL_COLOR }}>
          Total
        </span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {rows.map(({ id, label, level }) => (
          <li
            key={id}
            className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/40 px-2 py-1.5"
          >
            <span className="flex-1 truncate text-sm text-white">{label}</span>
            <span
              className="w-16 rounded-md py-0.5 text-center text-sm font-bold"
              style={{ backgroundColor: LEVEL_COLORS[level], color: LEVEL_TEXT[level] }}
            >
              {fmt(counts.month[id])}
            </span>
            <span className="w-12 text-center text-sm font-bold" style={{ color: TOTAL_COLOR }}>
              {fmt(counts.total[id])}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

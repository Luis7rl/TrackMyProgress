import { BACK_MUSCLES, BODY_BASE, FACE, FRONT_MUSCLES } from '../lib/bodyShapes'
import { LEVEL_COLORS, LEVEL_LABELS, ZONES, zoneLevel } from '../lib/muscleGroups'

const BODY_COLOR = '#334155'
const OUTLINE = '#94a3b8'
const MIRROR = 'translate(120 0) scale(-1 1)'
const ZONE_LABEL = Object.fromEntries(ZONES.map((z) => [z.id, z.label]))

const monthName = () => new Date().toLocaleDateString('es-ES', { month: 'long' })

function Muscle({ zone, d, counts, monthMax }) {
  const level = zoneLevel(counts.month[zone], monthMax)
  const title = `${ZONE_LABEL[zone]}: ${counts.month[zone]} este mes · ${counts.total[zone]} en total`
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

      <p className="mb-2 mt-5 text-xs text-slate-300">Veces entrenado (total · este mes)</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {ZONES.map(({ id, label }) => {
          const level = zoneLevel(counts.month[id], monthMax)
          return (
            <div
              key={id}
              className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/40 px-2 py-1.5"
            >
              <span
                className="h-6 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: LEVEL_COLORS[level] }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs text-white">{label}</p>
                <p className="text-sm font-semibold text-violet-300">
                  {counts.total[id]} <span className="text-xs font-normal text-slate-300">· {counts.month[id]}</span>
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

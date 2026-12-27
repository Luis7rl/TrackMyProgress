import { BACK_MUSCLES, BODY_BASE, FRONT_MUSCLES } from '../lib/bodyShapes'
import { intensityLevel, levelOpacity } from '../lib/muscleGroups'

const FILL = '139, 92, 246' // violet-500 en rgb, para poder variar la opacidad
const BODY_COLOR = '#334155'
const OUTLINE = '#64748b'
const MIRROR = 'translate(120 0) scale(-1 1)'

function Muscle({ group, d, count, maxCount }) {
  const opacity = levelOpacity(intensityLevel(count, maxCount))
  const title = `${group}: ${count} ${count === 1 ? 'serie' : 'series'}`
  // El mismo trazado dos veces: el lado izquierdo y su reflejo para el derecho.
  return [undefined, MIRROR].map((transform) => (
    <path
      key={transform ?? 'left'}
      d={d}
      transform={transform}
      fill={`rgba(${FILL}, ${opacity})`}
      stroke={OUTLINE}
      strokeWidth="1"
      strokeLinejoin="round"
    >
      <title>{title}</title>
    </path>
  ))
}

function Body({ muscles, volumes, maxCount }) {
  return (
    <svg viewBox="0 0 120 300" className="w-full max-w-[140px]" role="img">
      {BODY_BASE.map(({ tag: Tag, props }, i) => (
        <Tag key={i} {...props} fill={BODY_COLOR} />
      ))}
      {muscles.map((m, i) => (
        <Muscle key={i} group={m.group} d={m.d} count={volumes[m.group] ?? 0} maxCount={maxCount} />
      ))}
    </svg>
  )
}

const BodyFront = (props) => <Body muscles={FRONT_MUSCLES} {...props} />
const BodyBack = (props) => <Body muscles={BACK_MUSCLES} {...props} />

const LEGEND = [
  { label: 'Sin trabajar', level: 0 },
  { label: 'Poco', level: 1 },
  { label: 'Medio', level: 2 },
  { label: 'Bastante', level: 3 },
  { label: 'El más trabajado', level: 4 },
]

const GROUP_LABELS = [
  { group: 'Pecho', label: 'Pecho' },
  { group: 'Espalda', label: 'Espalda' },
  { group: 'Hombros', label: 'Hombro' },
  { group: 'Brazos', label: 'Brazo' },
  { group: 'Abdomen', label: 'Abdomen' },
  { group: 'Gluteos', label: 'Glúteo' },
  { group: 'Piernas', label: 'Piernas' },
]

export default function MuscleMap({ volumes }) {
  const maxCount = Math.max(0, ...Object.values(volumes))

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">
      <p className="mb-4 text-sm font-medium text-white">Grupos musculares trabajados</p>
      <div className="flex justify-center gap-8">
        <div className="flex flex-col items-center gap-1">
          <BodyFront volumes={volumes} maxCount={maxCount} />
          <span className="text-xs text-white">Frontal</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <BodyBack volumes={volumes} maxCount={maxCount} />
          <span className="text-xs text-white">Trasera</span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {GROUP_LABELS.map(({ group, label }) => (
          <div
            key={group}
            className="flex flex-col items-center rounded-lg border border-slate-800 bg-slate-950/40 px-2 py-1.5"
          >
            <span className="text-xs text-white">{label}</span>
            <span className="text-sm font-semibold text-violet-300">{volumes[group] ?? 0}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        {LEGEND.map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-sm border border-slate-600"
              style={{ backgroundColor: `rgba(${FILL}, ${levelOpacity(l.level)})` }}
            />
            <span className="text-xs text-white">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

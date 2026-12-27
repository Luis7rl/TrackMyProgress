import { useMemo, useState } from 'react'
import { lastDays, TREND_DAYS, trendChange, trendSeries } from '../lib/weightTrend'

const RANGES = [
  { key: '30', label: '30 días', days: 30 },
  { key: '90', label: '3 meses', days: 90 },
  { key: 'all', label: 'Todo', days: null },
]

const W = 600
const H = 230
const PAD = { left: 44, right: 14, top: 14, bottom: 28 }

const fmtKg = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const fmtDate = (t) => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

// entries: ordenadas de más antigua a más reciente. target: objetivo en kg (opcional).
export default function WeightChart({ entries, target }) {
  const [range, setRange] = useState('all')
  // La tendencia se calcula con todo el historial y luego se recorta, para que
  // el primer punto del periodo no se distorsione por falta de datos anteriores.
  const full = useMemo(() => trendSeries(entries), [entries])
  const days = RANGES.find((r) => r.key === range).days
  const series = useMemo(() => lastDays(full, days), [full, days])
  const change = useMemo(() => trendChange(full, 30), [full])

  if (full.length < 2) {
    return <p className="py-8 text-center text-sm text-white">Añade al menos dos registros para ver la gráfica.</p>
  }

  const shownTarget = target != null && Number.isFinite(Number(target)) ? Number(target) : null
  const values = series.flatMap((p) => [p.weight, p.trend]).concat(shownTarget != null ? [shownTarget] : [])
  // Eje con saltos redondos (0,5 / 1 / 2 / 5 kg) y como mucho ~5 marcas.
  const rawMin = Math.min(...values) - 0.2
  const rawMax = Math.max(...values) + 0.2
  const step = [0.5, 1, 2, 5, 10].find((st) => (rawMax - rawMin) / st <= 5) ?? 10
  const lo = Math.floor(rawMin / step) * step
  const hi = Math.ceil(rawMax / step) * step
  const tMin = series[0].t
  const tMax = series[series.length - 1].t
  const x = (t) => PAD.left + (tMax === tMin ? 0.5 : (t - tMin) / (tMax - tMin)) * (W - PAD.left - PAD.right)
  const y = (kg) => PAD.top + (1 - (kg - lo) / (hi - lo || 1)) * (H - PAD.top - PAD.bottom)

  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step)
  const trendPath = series.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(p.t)} ${y(p.trend)}`).join(' ')
  const last = full[full.length - 1]

  // Verde si el cambio va hacia el objetivo; sin objetivo, neutro.
  let changeTone = 'text-white'
  if (change && change.value !== 0 && shownTarget != null) {
    const wantsDown = last.trend > shownTarget
    changeTone = (change.value < 0) === wantsDown ? 'text-emerald-400' : 'text-amber-400'
  }

  return (
    <div>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold">{fmtKg(last.trend)} kg</p>
          <p className="text-xs text-slate-300">Tendencia actual (media de {TREND_DAYS} días)</p>
        </div>
        {change && (
          <div className="text-right">
            <p className={`text-lg font-semibold ${changeTone}`}>
              {change.value > 0 ? '▲ +' : change.value < 0 ? '▼ ' : ''}
              {fmtKg(change.value)} kg
            </p>
            <p className="text-xs text-slate-300">en {change.days >= 28 ? '30 días' : `${change.days} días`}</p>
          </div>
        )}
      </div>

      <div className="mb-2 flex gap-1.5">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRange(r.key)}
            aria-pressed={range === r.key}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              range === r.key
                ? 'border-violet-500 bg-violet-500/10 font-medium text-violet-400'
                : 'border-slate-800 text-white hover:border-slate-600'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Gráfica de peso con tendencia">
        {ticks.map((kg) => (
          <g key={kg}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(kg)} y2={y(kg)} className="stroke-slate-800" strokeWidth="1" />
            <text x={PAD.left - 6} y={y(kg) + 4} textAnchor="end" className="fill-slate-400" fontSize="11">
              {fmtKg(kg)}
            </text>
          </g>
        ))}

        {shownTarget != null && shownTarget >= lo && shownTarget <= hi && (
          <g>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(shownTarget)}
              y2={y(shownTarget)}
              stroke="#22c55e"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            <text x={W - PAD.right} y={y(shownTarget) - 5} textAnchor="end" fill="#22c55e" fontSize="11">
              Objetivo {fmtKg(shownTarget)}
            </text>
          </g>
        )}

        {series.map((p) => (
          <circle key={p.id ?? p.date} cx={x(p.t)} cy={y(p.weight)} r="3" fill="#94a3b8" opacity="0.7">
            <title>{`${fmtDate(p.t)}: ${fmtKg(p.weight)} kg`}</title>
          </circle>
        ))}

        <path d={trendPath} fill="none" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x(tMax)} cy={y(series[series.length - 1].trend)} r="4.5" fill="#a78bfa" />

        <text x={PAD.left} y={H - 8} className="fill-slate-400" fontSize="11">
          {fmtDate(tMin)}
        </text>
        <text x={W - PAD.right} y={H - 8} textAnchor="end" className="fill-slate-400" fontSize="11">
          {fmtDate(tMax)}
        </text>
      </svg>

      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400 opacity-70" /> Peso de cada día
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 rounded-full bg-violet-400" /> Tendencia
        </span>
        {shownTarget != null && (
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-emerald-500" /> Objetivo
          </span>
        )}
      </div>
    </div>
  )
}

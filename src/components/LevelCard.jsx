import { Link } from 'react-router-dom'
import ProgressBar from './ProgressBar'

const fmt = (n) => Math.round(n).toLocaleString('es-ES')

// Insignia con el nivel y barra hasta el siguiente. Con `to` es un enlace (Inicio);
// con `showBreakdown` enseña de dónde sale la experiencia (Logros).
export default function LevelCard({ info, parts, to, showBreakdown = false }) {
  if (!info) return null
  const color = info.title.color

  const body = (
    <>
      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-[3px]"
          style={{ borderColor: color, backgroundColor: `${color}22`, boxShadow: `0 0 18px ${color}44` }}
        >
          <span className="text-[9px] font-bold uppercase leading-none tracking-wider" style={{ color }}>
            Nivel
          </span>
          <span className="text-2xl font-extrabold leading-none">{info.level}</span>
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="text-lg font-bold leading-tight" style={{ color }}>
            {info.title.name}
          </p>
          <p className="text-xs text-slate-300">
            {fmt(info.xp)} XP en total
            {info.maxed ? ' · nivel máximo' : ` · te faltan ${fmt(info.toNext)} para el nivel ${info.level + 1}`}
          </p>
        </div>
        {to && <span className="text-sm text-violet-400">→</span>}
      </div>
      <div className="mt-3">
        <ProgressBar percent={info.percent} />
        <p className="mt-1 flex justify-between text-xs text-slate-300">
          <span>
            {fmt(info.inLevel)} / {fmt(info.needed)} XP
          </span>
          <span>{info.maxed ? 'Máximo' : `Nivel ${info.level + 1}`}</span>
        </p>
        {info.challenges && (
          <p className="mt-2 text-left text-xs text-slate-300">
            📅 Retos del mes: {info.challenges.done}/{info.challenges.total}
          </p>
        )}
      </div>

      {showBreakdown && parts && (
        <div className="mt-4 border-t border-slate-800 pt-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">De dónde sale tu experiencia</p>
          <ul className="space-y-1 text-sm">
            {[...parts]
              .sort((a, b) => b.xp - a.xp)
              .map((p) => (
                <li key={p.key} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {p.icon} {p.label}
                    <span className="text-slate-400">
                      {' '}
                      · {p.amount.toLocaleString('es-ES', { maximumFractionDigits: 1 })} {p.unit}
                    </span>
                  </span>
                  <span className="font-semibold text-violet-300">+{fmt(p.xp)}</span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </>
  )

  const cls = 'block w-full rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 p-4 shadow-lg shadow-violet-600/10'
  return to ? (
    <Link to={to} className={`${cls} mt-4 hover:border-violet-400`}>
      {body}
    </Link>
  ) : (
    <div className={`${cls} mb-6`}>{body}</div>
  )
}

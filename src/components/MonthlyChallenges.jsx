import ProgressBar from './ProgressBar'
import { DIFFICULTY_LABELS, evaluateMonth, MONTH_NAMES, monthKeyOf } from '../lib/challenges'

const DIFF_COLORS = ['#22c55e', '#facc15', '#f97316']

// Retos del mes en curso. Cambian solos cada mes; los de secciones desactivadas no salen.
export default function MonthlyChallenges({ byMonth, modules, now = new Date() }) {
  const key = monthKeyOf(now)
  const list = evaluateMonth(key, byMonth[key]).filter((c) => modules[c.module])
  if (list.length === 0) return null

  const done = list.filter((c) => c.done).length
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysLeft = lastDay - now.getDate()
  const show = (v) => v.toLocaleString('es-ES', { maximumFractionDigits: 1 })

  return (
    <section className="mb-8">
      <h2 className="mb-1 flex items-center justify-between text-sm font-medium text-white">
        <span>📅 Retos de {MONTH_NAMES[now.getMonth()]}</span>
        <span className="text-slate-300">
          {done}/{list.length}
        </span>
      </h2>
      <p className="mb-3 text-xs text-slate-300">
        {daysLeft === 0 ? 'Último día del mes' : `Quedan ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}`}. Cada mes toca un reto
        distinto; los difíciles dan más experiencia.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((c) => {
          const color = DIFF_COLORS[c.diff]
          return (
            <li
              key={c.id}
              className="rounded-xl border p-4"
              style={{
                borderColor: c.done ? `${color}99` : 'var(--color-slate-800)',
                backgroundImage: c.done ? `linear-gradient(to bottom, ${color}26, transparent 70%)` : undefined,
              }}
            >
              <div className="flex items-start gap-3">
                <span className={`text-2xl ${c.done ? '' : 'opacity-60 grayscale'}`}>{c.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.text}</p>
                  <span
                    className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={c.done ? { backgroundColor: color, color: '#020617' } : { border: `1px solid ${color}88`, color }}
                  >
                    {DIFFICULTY_LABELS[c.diff]} · +{c.xp} XP
                  </span>
                </div>
                {c.done && (
                  <span className="text-lg font-bold" style={{ color }}>
                    ✓
                  </span>
                )}
              </div>
              {!c.done && (
                <div className="mt-3">
                  <ProgressBar percent={Math.min(100, (c.current / c.target) * 100)} />
                  <p className="mt-1 text-right text-xs text-slate-300">
                    {show(c.current)} / {show(c.target)}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

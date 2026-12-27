import { isUnlocked, TIERS } from '../lib/achievements'
import ProgressBar from './ProgressBar'

// Redondea hacia abajo a 1 decimal para mostrar el progreso sin adelantarse a la meta.
const floor1 = (n) => Math.floor(n * 10) / 10

export default function AchievementCard({ a }) {
  const unlocked = isUnlocked(a)
  const percent = Math.min(100, (a.current / a.target) * 100)
  const tier = TIERS[a.tier]
  const show = (n) => (Number.isInteger(n) ? n : floor1(n)).toLocaleString('es-ES')

  return (
    <li
      className="rounded-xl border p-4"
      style={
        unlocked
          ? {
              borderColor: `${tier.color}99`,
              backgroundImage: `linear-gradient(to bottom, ${tier.color}26, transparent 70%)`,
              boxShadow: `0 0 18px ${tier.color}22`,
            }
          : { borderColor: 'var(--color-slate-800)', backgroundColor: 'color-mix(in oklab, var(--color-slate-900) 50%, transparent)' }
      }
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-2xl ${
            unlocked ? '' : 'opacity-50 grayscale'
          }`}
          style={{
            borderColor: unlocked ? tier.color : 'var(--color-slate-600)',
            backgroundColor: unlocked ? `${tier.color}22` : 'transparent',
          }}
        >
          {a.icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`font-semibold ${unlocked ? 'text-white' : 'text-slate-200'}`}>{a.name}</p>
          <p className="text-xs text-slate-300">{a.desc}</p>
          <span
            className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={
              unlocked
                ? { backgroundColor: tier.color, color: '#020617' }
                : { border: `1px solid ${tier.color}88`, color: tier.color }
            }
          >
            {tier.label}
          </span>
        </div>
        {unlocked && (
          <span className="text-lg font-bold" style={{ color: tier.color }}>
            ✓
          </span>
        )}
      </div>
      {!unlocked && (
        <div className="mt-3">
          <ProgressBar percent={percent} />
          <p className="mt-1 text-right text-xs text-slate-300">
            {show(a.current)} / {show(a.target)}
          </p>
        </div>
      )}
    </li>
  )
}

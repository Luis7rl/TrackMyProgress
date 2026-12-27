import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AchievementCard from '../components/AchievementCard'
import LevelCard from '../components/LevelCard'
import MonthlyChallenges from '../components/MonthlyChallenges'
import ProgressBar from '../components/ProgressBar'
import { useAuth } from '../context/AuthContext'
import { ACHIEVEMENT_GROUPS, isUnlocked, TIERS } from '../lib/achievements'
import { isAdmin } from '../lib/adminUser'
import { DEFAULT_MODULES, fetchModuleSettings } from '../lib/moduleSettings'
import { fetchProgressStats } from '../lib/progressStats'
import { computeProgress } from '../lib/xp'

export default function Logros() {
  const [stats, setStats] = useState(null)
  const [modules, setModules] = useState(DEFAULT_MODULES)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const admin = isAdmin(user)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const [mods, data] = await Promise.all([
          fetchModuleSettings().catch(() => DEFAULT_MODULES),
          fetchProgressStats({ admin }),
        ])
        if (!active) return
        setModules(mods)
        setStats(data)
      } catch (err) {
        if (active) setError(err.message)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [admin])

  const progress = useMemo(() => (stats ? computeProgress(stats) : null), [stats])
  const achievements = progress?.achievements ?? []
  const xp = progress?.xp
  const level = progress?.level
  const visibleGroups = ACHIEVEMENT_GROUPS.filter((g) => (g.adminOnly ? admin : true) && (g.module ? modules[g.module] : true))
  const visible = achievements.filter((a) => visibleGroups.some((g) => g.key === a.group))
  const unlockedCount = visible.filter(isUnlocked).length

  return (
    <div>
      <Link to="/" className="mb-4 inline-block text-sm text-violet-500 hover:underline">
        ← Inicio
      </Link>

      <h1 className="mb-6 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-violet-500">
        🏅 Logros
      </h1>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
      {!stats && !error && <p className="text-sm text-white">Cargando...</p>}

      {stats && (
        <>
          <LevelCard info={level} parts={xp?.parts} showBreakdown />

          <MonthlyChallenges byMonth={stats.byMonth} modules={modules} />

          <div className="mb-8 rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 p-4 shadow-lg shadow-violet-600/10">
            <p className="text-2xl font-semibold">
              {unlockedCount} de {visible.length}
            </p>
            <p className="mb-3 text-sm text-white">Logros desbloqueados</p>
            <ProgressBar percent={visible.length ? (unlockedCount / visible.length) * 100 : 0} />
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {TIERS.map((t, i) => {
                const inTier = visible.filter((a) => a.tier === i)
                const done = inTier.filter(isUnlocked).length
                return (
                  <div key={t.key} className="rounded-lg border px-2 py-1.5 text-center" style={{ borderColor: `${t.color}66` }}>
                    <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: t.color }}>
                      {t.label}
                    </p>
                    <p className="text-sm font-semibold">
                      {done}/{inTier.length}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          {visibleGroups.map((group) => {
            const list = visible.filter((a) => a.group === group.key)
            if (list.length === 0) return null
            const done = list.filter(isUnlocked).length
            return (
              <section key={group.key} className="mb-8">
                <h2 className="mb-3 flex items-center justify-between text-sm font-medium text-white">
                  <span>
                    {group.icon} {group.label}
                  </span>
                  <span className="text-slate-300">
                    {done}/{list.length}
                  </span>
                </h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {list.map((a) => (
                    <AchievementCard key={a.id} a={a} />
                  ))}
                </ul>
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}

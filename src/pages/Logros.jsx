import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar'
import { ACHIEVEMENT_GROUPS, buildAchievements, isUnlocked } from '../lib/achievements'
import { DEFAULT_MODULES, fetchModuleSettings } from '../lib/moduleSettings'
import { fetchAllWorkoutSets, findRecords } from '../lib/records'
import { computeBestStreak } from '../lib/streaks'
import { supabase } from '../lib/supabaseClient'

function AchievementCard({ a }) {
  const unlocked = isUnlocked(a)
  const percent = Math.min(100, (a.current / a.target) * 100)

  return (
    <li
      className={`rounded-xl border p-4 shadow-sm ${
        unlocked
          ? 'border-violet-500/50 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50'
          : 'border-slate-800 bg-slate-900/50'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className={`text-3xl ${unlocked ? '' : 'opacity-40 grayscale'}`}>{a.icon}</span>
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${unlocked ? 'text-white' : 'text-slate-200'}`}>{a.name}</p>
          <p className="text-xs text-slate-300">{a.desc}</p>
        </div>
        {unlocked && <span className="text-emerald-400">✓</span>}
      </div>
      {!unlocked && (
        <div className="mt-3">
          <ProgressBar percent={percent} />
          <p className="mt-1 text-right text-xs text-slate-300">
            {a.current.toLocaleString('es-ES')} / {a.target.toLocaleString('es-ES')}
          </p>
        </div>
      )}
    </li>
  )
}

export default function Logros() {
  const [stats, setStats] = useState(null)
  const [modules, setModules] = useState(DEFAULT_MODULES)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const [
          mods,
          { data: workouts, error: wErr },
          { data: running, error: rErr },
          { data: steps, error: sErr },
          { data: study, error: stErr },
          { count: weightLogs, error: wgErr },
          allSets,
        ] = await Promise.all([
          fetchModuleSettings().catch(() => DEFAULT_MODULES),
          supabase.from('workouts').select('date'),
          supabase.from('running_sessions').select('distance_km'),
          supabase.from('step_logs').select('steps'),
          supabase.from('study_sessions').select('duration_minutes'),
          supabase.from('body_weight_logs').select('id', { count: 'exact', head: true }),
          fetchAllWorkoutSets(),
        ])

        const err = wErr || rErr || sErr || stErr || wgErr
        if (!active) return
        if (err) throw err

        setModules(mods)
        setStats({
          workouts: workouts.length,
          bestStreak: computeBestStreak(workouts.map((w) => w.date)),
          records: findRecords(allSets).length,
          runs: running.length,
          km: running.reduce((sum, r) => sum + Number(r.distance_km), 0),
          totalSteps: steps.reduce((sum, x) => sum + x.steps, 0),
          bestSteps: steps.reduce((max, x) => Math.max(max, x.steps), 0),
          studyHours: study.reduce((sum, x) => sum + x.duration_minutes, 0) / 60,
          weightLogs: weightLogs ?? 0,
        })
      } catch (err) {
        if (active) setError(err.message)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const achievements = useMemo(() => (stats ? buildAchievements(stats) : []), [stats])
  const visibleGroups = ACHIEVEMENT_GROUPS.filter((g) => modules[g.module])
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
          <div className="mb-8 rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 p-4 shadow-lg shadow-violet-600/10">
            <p className="text-2xl font-semibold">
              {unlockedCount} de {visible.length}
            </p>
            <p className="mb-3 text-sm text-white">Logros desbloqueados</p>
            <ProgressBar percent={visible.length ? (unlockedCount / visible.length) * 100 : 0} />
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

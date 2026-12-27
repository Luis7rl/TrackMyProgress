import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AchievementCard from '../components/AchievementCard'
import ProgressBar from '../components/ProgressBar'
import { useAuth } from '../context/AuthContext'
import { ACHIEVEMENT_GROUPS, buildAchievements, isUnlocked, TIERS } from '../lib/achievements'
import { isAdmin } from '../lib/adminUser'
import { DEFAULT_GOALS, fetchGoals } from '../lib/goals'
import { DEFAULT_MODULES, fetchModuleSettings } from '../lib/moduleSettings'
import { fetchAllWorkoutSets, findRecords } from '../lib/records'
import { fetchPointsSummary, fetchRedemptions } from '../lib/rewards'
import { findRunRecords } from '../lib/runRecords'
import { computeBestStreak, countPerfectWeeks } from '../lib/streaks'
import { supabase } from '../lib/supabaseClient'

// Redondea hacia abajo a 1 decimal: así un 9,96 no desbloquea por error la meta de 10.
const floor1 = (n) => Math.floor(n * 10) / 10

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
        const [
          mods,
          { data: workouts, error: wErr },
          { data: running, error: rErr },
          { data: steps, error: sErr },
          { data: study, error: stErr },
          { data: weights, error: wgErr },
          { count: dietDays, error: dErr },
          allSets,
          goals,
          pointsData,
        ] = await Promise.all([
          fetchModuleSettings().catch(() => DEFAULT_MODULES),
          supabase.from('workouts').select('date'),
          supabase.from('running_sessions').select('id, date, distance_km, duration_seconds, created_at'),
          supabase.from('step_logs').select('steps'),
          supabase.from('study_sessions').select('duration_minutes'),
          supabase.from('body_weight_logs').select('date, weight_kg').order('date', { ascending: true }),
          supabase.from('diet_logs').select('id', { count: 'exact', head: true }),
          fetchAllWorkoutSets(),
          fetchGoals().catch(() => DEFAULT_GOALS),
          admin ? Promise.all([fetchPointsSummary(), fetchRedemptions()]).catch(() => null) : null,
        ])

        const err = wErr || rErr || sErr || stErr || wgErr || dErr
        if (!active) return
        if (err) throw err

        setModules(mods)
        const dates = workouts.map((w) => w.date)
        const firstWeight = weights[0] ? Number(weights[0].weight_kg) : null
        const lastWeight = weights.length ? Number(weights[weights.length - 1].weight_kg) : null
        const target = goals.target_weight_kg
        const weightGoalReached =
          firstWeight != null && target != null && weights.length >= 2 &&
          ((firstWeight > target && lastWeight <= target) || (firstWeight < target && lastWeight >= target))
        const lifted = allSets.reduce((sum, x) => sum + (x.weight_kg && x.reps ? x.weight_kg * x.reps : 0), 0)

        setStats({
          workouts: workouts.length,
          bestStreak: computeBestStreak(dates),
          perfectWeeks: countPerfectWeeks(dates, goals.target_weekly_workouts ?? DEFAULT_GOALS.target_weekly_workouts),
          sets: allSets.length,
          volumeTons: floor1(lifted / 1000),
          exercises: new Set(allSets.map((x) => x.exercise_name.trim().toLowerCase())).size,
          records: findRecords(allSets).length,
          runs: running.length,
          km: floor1(running.reduce((sum, r) => sum + Number(r.distance_km), 0)),
          longestRun: floor1(running.reduce((max, r) => Math.max(max, Number(r.distance_km)), 0)),
          runRecords: Object.keys(findRunRecords(running).byId).length,
          totalSteps: steps.reduce((sum, x) => sum + x.steps, 0),
          bestSteps: steps.reduce((max, x) => Math.max(max, x.steps), 0),
          activeStepDays: steps.filter((x) => x.steps >= 10000).length,
          studyHours: floor1(study.reduce((sum, x) => sum + x.duration_minutes, 0) / 60),
          dietDays: dietDays ?? 0,
          weightLogs: weights.length,
          weightChange: firstWeight != null ? floor1(Math.abs(lastWeight - firstWeight)) : 0,
          weightGoalReached,
          points: pointsData ? pointsData[0].earned : 0,
          redemptions: pointsData ? pointsData[1].length : 0,
        })
      } catch (err) {
        if (active) setError(err.message)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [admin])

  const achievements = useMemo(() => (stats ? buildAchievements(stats) : []), [stats])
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

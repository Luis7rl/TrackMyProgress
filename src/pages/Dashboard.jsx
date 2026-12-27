import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LevelCard from '../components/LevelCard'
import ProgressBar from '../components/ProgressBar'
import { estimateBurn } from '../lib/calorieEstimate'
import { mondayOf, toDateKey } from '../lib/dates'
import { DEFAULT_GOALS, fetchGoals } from '../lib/goals'
import { fetchProfile } from '../lib/profile'
import { useAuth } from '../context/AuthContext'
import { isAdmin } from '../lib/adminUser'
import { fetchMonthlySummary } from '../lib/monthly'
import { fetchProgressStats } from '../lib/progressStats'
import { listSharedWithMe } from '../lib/sharing'
import { computeBestStreak, computeWeekStreak } from '../lib/streaks'
import { supabase } from '../lib/supabaseClient'
import { computeProgress } from '../lib/xp'
import { evaluateMonth, monthKeyOf } from '../lib/challenges'

// Dias que quedan de la semana actual (hoy incluido; el domingo devuelve 1).
function daysLeftInWeek() {
  return 7 - ((new Date().getDay() + 6) % 7)
}

function streakMessage({ streak, trainedThisWeek, daysLeft }) {
  if (trainedThisWeek) {
    return { tone: 'ok', text: 'Racha asegurada esta semana. ¡Buen trabajo!' }
  }
  if (streak > 0) {
    const days = daysLeft === 1 ? 'Solo te queda hoy' : `Te quedan ${daysLeft} días`
    return { tone: 'warn', text: `${days} para entrenar y no perder tu racha.` }
  }
  return { tone: 'neutral', text: 'Entrena esta semana para empezar tu racha.' }
}

// La llama refleja lo larga que es la racha: apagada sin racha, y a partir
// de ciertos umbrales crece y cambia a morado para que se note el esfuerzo.
function flameStyle(streak) {
  if (!streak) return { size: 'text-6xl', filter: 'grayscale(1) opacity(0.5)' }
  if (streak <= 10) return { size: 'text-6xl', filter: 'none' }
  if (streak <= 50) return { size: 'text-7xl', filter: 'none' }
  if (streak <= 100) return { size: 'text-7xl', filter: 'hue-rotate(220deg) saturate(1.6)' }
  return { size: 'text-8xl', filter: 'hue-rotate(220deg) saturate(1.6)' }
}

// Diferencia con la semana pasada. Si baja, no se pinta en rojo: solo informa.
// `redDown`: pinta de rojo lo que baja (resumen mensual). En el semanal solo informa.
function Delta({ value, unit = '', period = 'semana pasada', redDown = false }) {
  if (value === 0) return <p className="mt-1 text-xs text-slate-400">Igual que {period}</p>
  const up = value > 0
  const shown = Number.isInteger(value) ? Math.abs(value) : Math.abs(value).toFixed(1)
  const tone = up ? 'text-emerald-400' : redDown ? 'text-red-400' : 'text-slate-400'
  return (
    <p className={`mt-1 text-xs font-medium ${tone}`}>
      {up ? '▲' : '▼'} {Number(shown).toLocaleString('es-ES')}
      {unit} vs {period}
    </p>
  )
}

// Diferencia del mes en curso con el mismo periodo del mes anterior (redondeada a 1 decimal).
function monthDelta(current, prev, prevMonthName, unit = '') {
  return { value: Math.round((current - prev) * 10) / 10, unit, period: prevMonthName, redDown: true }
}

function StatCard({ value, label, hero, delta, prevLabel }) {
  return (
    <div
      className={
        hero
          ? 'rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 p-4 shadow-lg shadow-violet-600/10'
          : 'rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm'
      }
    >
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-sm text-white">{label}</p>
      {delta && <Delta value={delta.value} unit={delta.unit} period={delta.period} redDown={delta.redDown} />}
      {prevLabel && <p className="mt-1 text-xs text-slate-400">{prevLabel}</p>}
    </div>
  )
}

function GoalProgress({ title, current, target, unit, hint }) {
  const done = current >= target
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-left shadow-sm">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-sm font-medium text-white">{title}</p>
        <p className={`text-sm font-semibold ${done ? 'text-emerald-400' : ''}`}>
          {current.toLocaleString('es-ES')} de {target.toLocaleString('es-ES')}
          {unit}
        </p>
      </div>
      <ProgressBar percent={(current / target) * 100} />
      <p className="mt-2 text-xs text-slate-300">{done ? '¡Objetivo semanal cumplido! 🎉' : hint}</p>
    </div>
  )
}

export default function Dashboard() {
  const [username, setUsername] = useState(null)
  const [streak, setStreak] = useState(null)
  const [bestStreak, setBestStreak] = useState(0)
  const [weekly, setWeekly] = useState(null)
  const [totals, setTotals] = useState(null)
  const [error, setError] = useState('')
  const [friendsCount, setFriendsCount] = useState(0)
  const [monthly, setMonthly] = useState(null)
  const [level, setLevel] = useState(null)
  const { user } = useAuth()
  const admin = isAdmin(user)

  // El resumen mensual es secundario: si falla no tumba el resto de Inicio.
  useEffect(() => {
    fetchMonthlySummary({ withPoints: admin })
      .then(setMonthly)
      .catch(() => {})
  }, [admin])

  // El nivel es secundario: si falla (o tarda) no tumba el resto de Inicio.
  useEffect(() => {
    let active = true
    fetchProgressStats({ admin })
      .then((stats) => {
        if (!active) return
        const month = evaluateMonth(monthKeyOf(new Date()), stats.byMonth[monthKeyOf(new Date())])
        setLevel({ ...computeProgress(stats).level, challenges: { done: month.filter((c) => c.done).length, total: month.length } })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [admin])

  // Si la función aún no existe en la base de datos, simplemente no se muestra el acceso.
  useEffect(() => {
    listSharedWithMe()
      .then((people) => setFriendsCount(people.length))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const monday = mondayOf(new Date())
        const mondayKey = toDateKey(monday)
        const lastMonday = new Date(monday)
        lastMonday.setDate(lastMonday.getDate() - 7)
        const lastMondayKey = toDateKey(lastMonday)

        const [
          goals,
          { data: prevRunning, error: pRErr },
          { data: prevSteps, error: pSErr },
          { data: prevStudy, error: pStErr },
          profile,
          { data: allWorkouts, error: allWErr },
          { data: weekWorkouts, error: wErr },
          { data: allRunning, error: allRErr },
          { data: weekRunning, error: rErr },
          { data: allSteps, error: allSErr },
          { data: weekSteps, error: sErr },
          { data: allStudy, error: allStErr },
          { data: weekStudy, error: stErr },
          { data: weight, error: wgErr },
        ] = await Promise.all([
          fetchGoals().catch(() => DEFAULT_GOALS),
          supabase.from('running_sessions').select('distance_km').gte('date', lastMondayKey).lt('date', mondayKey),
          supabase.from('step_logs').select('steps').gte('date', lastMondayKey).lt('date', mondayKey),
          supabase
            .from('study_sessions')
            .select('duration_minutes')
            .gte('date', lastMondayKey)
            .lt('date', mondayKey),
          fetchProfile(),
          supabase.from('workouts').select('date'),
          supabase.from('workouts').select('date').gte('date', mondayKey),
          supabase.from('running_sessions').select('distance_km'),
          supabase.from('running_sessions').select('distance_km').gte('date', mondayKey),
          supabase.from('step_logs').select('steps'),
          supabase.from('step_logs').select('steps').gte('date', mondayKey),
          supabase.from('study_sessions').select('duration_minutes'),
          supabase.from('study_sessions').select('duration_minutes').gte('date', mondayKey),
          supabase.from('body_weight_logs').select('weight_kg').order('date', { ascending: false }).limit(1),
        ])

        const err =
          allWErr || wErr || allRErr || rErr || allSErr || sErr || allStErr || stErr || wgErr || pRErr || pSErr || pStErr
        if (!active) return
        if (err) throw err

        setUsername(profile?.username ?? null)
        const workoutDates = allWorkouts.map((w) => w.date)
        setStreak(computeWeekStreak(workoutDates))
        setBestStreak(computeBestStreak(workoutDates))

        const weightKg = weight[0]?.weight_kg

        const weekKm = weekRunning.reduce((sum, r) => sum + Number(r.distance_km), 0)
        const weekStepsTotal = weekSteps.reduce((sum, s) => sum + s.steps, 0)
        const weekStudyMinutes = weekStudy.reduce((sum, s) => sum + s.duration_minutes, 0)
        const weekBurn = estimateBurn({
          steps: weekStepsTotal,
          km: weekKm,
          gymSessions: weekWorkouts.length,
          weightKg,
        })

        const prevKm = prevRunning.reduce((sum, r) => sum + Number(r.distance_km), 0)
        const prevStepsTotal = prevSteps.reduce((sum, s) => sum + s.steps, 0)
        const prevStudyMinutes = prevStudy.reduce((sum, s) => sum + s.duration_minutes, 0)

        setWeekly({
          gymCount: weekWorkouts.length,
          totalKm: weekKm,
          totalSteps: weekStepsTotal,
          studyHours: Math.round((weekStudyMinutes / 60) * 10) / 10,
          burn: weekBurn,
          prev: {
            gymCount: workoutDates.filter((d) => d >= lastMondayKey && d < mondayKey).length,
            totalKm: prevKm,
            totalSteps: prevStepsTotal,
            studyHours: Math.round((prevStudyMinutes / 60) * 10) / 10,
          },
          goals: {
            workouts: goals.target_weekly_workouts ?? DEFAULT_GOALS.target_weekly_workouts,
            km: goals.target_weekly_km,
          },
        })

        const allKm = allRunning.reduce((sum, r) => sum + Number(r.distance_km), 0)
        const allStepsTotal = allSteps.reduce((sum, s) => sum + s.steps, 0)
        const allStudyMinutes = allStudy.reduce((sum, s) => sum + s.duration_minutes, 0)
        const allBurn = estimateBurn({
          steps: allStepsTotal,
          km: allKm,
          gymSessions: allWorkouts.length,
          weightKg,
        })

        setTotals({
          gymCount: allWorkouts.length,
          totalKm: allKm,
          totalSteps: allStepsTotal,
          studyHours: Math.round((allStudyMinutes / 60) * 10) / 10,
          burn: allBurn,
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

  const flame = flameStyle(streak)
  const message =
    streak !== null && weekly
      ? streakMessage({ streak, trainedThisWeek: weekly.gymCount > 0, daysLeft: daysLeftInWeek() })
      : null
  const messageClass = {
    ok: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    warn: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    neutral: 'border-slate-700 bg-slate-800/50 text-slate-300',
  }

  return (
    <div className="flex flex-col items-center pt-6 text-center">
      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      <div className="flex w-full flex-col items-center rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 px-10 py-10 shadow-lg shadow-violet-600/10">
        {username && (
          <p className="mb-4 text-sm font-bold uppercase tracking-wider text-violet-300">Hola, {username}</p>
        )}
        <span className={`${flame.size} drop-shadow-[0_0_12px_rgba(139,92,246,0.6)]`} style={{ filter: flame.filter }}>
          🔥
        </span>
        <p className="mt-3 text-sm font-bold uppercase tracking-wider text-violet-300">Llevas</p>
        <p className="text-6xl font-extrabold text-violet-400">{streak === null ? '—' : streak}</p>
        <p className="mt-1 text-sm font-bold uppercase tracking-wider text-violet-300">
          {streak === 1 ? 'Semana seguida entrenando' : 'Semanas seguidas entrenando'}
        </p>
        {message && (
          <p className={`mt-5 rounded-full border px-4 py-1.5 text-sm font-medium ${messageClass[message.tone]}`}>
            {message.text}
          </p>
        )}
        {bestStreak > 0 && (
          <p className="mt-3 text-xs uppercase tracking-wider text-violet-300/80">
            Mejor racha: {bestStreak} {bestStreak === 1 ? 'semana' : 'semanas'}
          </p>
        )}
      </div>

      {level ? (
        <LevelCard info={level} to="/logros" />
      ) : (
        <Link
          to="/logros"
          className="mt-4 flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-left shadow-sm hover:border-violet-500/50"
        >
          <span className="flex items-center gap-2 text-sm font-medium">🏅 Nivel y logros</span>
          <span className="text-sm text-violet-400">Ver →</span>
        </Link>
      )}

      {friendsCount > 0 && (
        <Link
          to="/amigos"
          className="mt-3 flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-left shadow-sm hover:border-violet-500/50"
        >
          <span className="flex items-center gap-2 text-sm font-medium">👥 Progreso de amigos</span>
          <span className="text-sm text-violet-400">{friendsCount} →</span>
        </Link>
      )}

      {weekly && (
        <div className="mt-10 w-full text-left">
          <p className="mb-3 text-base font-bold uppercase tracking-wider text-slate-200">Esta semana</p>

          <div className="mb-3 flex flex-col gap-3">
            <GoalProgress
              title="🏋️ Entrenamientos"
              current={weekly.gymCount}
              target={weekly.goals.workouts}
              hint={(() => {
                const missing = weekly.goals.workouts - weekly.gymCount
                const left = daysLeftInWeek()
                const what = missing === 1 ? 'entrenamiento' : 'entrenamientos'
                const days = left === 1 ? 'solo queda hoy' : `quedan ${left} días`
                return missing > left
                  ? `Te faltan ${missing} ${what} y ${days}: cada entreno suma.`
                  : `Te faltan ${missing} ${what} · ${days}.`
              })()}
            />
            {weekly.goals.km > 0 && (
              <GoalProgress
                title="🏃 Kilómetros"
                current={Math.round(weekly.totalKm * 10) / 10}
                target={weekly.goals.km}
                unit=" km"
                hint={`Te faltan ${(weekly.goals.km - weekly.totalKm).toFixed(1)} km para tu objetivo.`}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard
              value={weekly.gymCount}
              label="Entrenamientos"
              delta={{ value: weekly.gymCount - weekly.prev.gymCount }}
            />
            <StatCard
              value={`${weekly.totalKm.toFixed(1)} km`}
              label="Corridos"
              delta={{ value: Math.round((weekly.totalKm - weekly.prev.totalKm) * 10) / 10, unit: ' km' }}
            />
            <StatCard
              value={weekly.totalSteps.toLocaleString('es-ES')}
              label="Pasos"
              delta={{ value: weekly.totalSteps - weekly.prev.totalSteps }}
            />
            <StatCard
              value={`${weekly.studyHours}h`}
              label="Estudio"
              delta={{ value: Math.round((weekly.studyHours - weekly.prev.studyHours) * 10) / 10, unit: ' h' }}
            />
            <StatCard value={`${weekly.burn.toLocaleString('es-ES')} kcal`} label="Quemadas en actividad" />
          </div>
        </div>
      )}

      {monthly && (
        <div className="mt-8 w-full text-left">
          <p className="mb-1 text-base font-bold uppercase tracking-wider text-slate-200">
            Este mes · <span className="capitalize">{monthly.monthName}</span>
          </p>
          <p className="mb-3 text-xs text-slate-300">
            Comparado con el mismo periodo de {monthly.prevMonthName} (del 1 al día de hoy).
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {monthly.current.points !== null && (
              <StatCard
                hero
                value={`${monthly.current.points.toLocaleString('es-ES')} pts`}
                label="Puntos ganados"
                delta={monthDelta(monthly.current.points, monthly.prev.points, monthly.prevMonthName)}
              />
            )}
            <StatCard
              value={monthly.current.gym}
              label="Entrenamientos"
              delta={monthDelta(monthly.current.gym, monthly.prev.gym, monthly.prevMonthName)}
            />
            <StatCard
              value={`${monthly.current.km.toFixed(1)} km`}
              label="Corridos"
              delta={monthDelta(monthly.current.km, monthly.prev.km, monthly.prevMonthName, ' km')}
            />
            <StatCard
              value={monthly.current.steps.toLocaleString('es-ES')}
              label="Pasos"
              delta={monthDelta(monthly.current.steps, monthly.prev.steps, monthly.prevMonthName)}
            />
            <StatCard
              value={`${monthly.current.studyHours}h`}
              label="Estudio"
              delta={monthDelta(monthly.current.studyHours, monthly.prev.studyHours, monthly.prevMonthName, ' h')}
            />
          </div>
        </div>
      )}

      {totals && (
        <div className="mt-8 w-full text-left">
          <p className="mb-3 text-base font-bold uppercase tracking-wider text-slate-200">Total histórico</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard value={totals.gymCount} label="Entrenamientos" />
            <StatCard value={`${totals.totalKm.toFixed(1)} km`} label="Corridos" />
            <StatCard value={totals.totalSteps.toLocaleString('es-ES')} label="Pasos" />
            <StatCard value={`${totals.studyHours}h`} label="Estudio" />
            <StatCard value={`${totals.burn.toLocaleString('es-ES')} kcal`} label="Quemadas en actividad" />
          </div>
        </div>
      )}
    </div>
  )
}

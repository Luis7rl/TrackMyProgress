import { useEffect, useMemo, useState } from 'react'
import ProgressBar from '../../components/ProgressBar'
import { useConfirm } from '../../context/ConfirmContext'
import { mondayOf, toDateKey, todayKey } from '../../lib/dates'
import { DEFAULT_GOALS, fetchGoals, saveGoal } from '../../lib/goals'
import { findRunRecords, MIN_PACE_KM } from '../../lib/runRecords'
import { supabase } from '../../lib/supabaseClient'

const VISIBLE_LIMIT = 10
const WEEKDAY_LABELS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function formatPace(distanceKm, durationSeconds) {
  if (!distanceKm) return '—'
  const secPerKm = durationSeconds / distanceKm
  const min = Math.floor(secPerKm / 60)
  const sec = Math.round(secPerKm % 60)
  return `${min}:${String(sec).padStart(2, '0')} /km`
}

const RECORD_LABELS = { distance: 'distancia', pace: 'ritmo' }

function shortDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}

function RecordsCard({ records }) {
  const { bestDistance, bestPace } = records
  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 shadow-sm">
      <p className="mb-3 text-sm font-medium text-white">🏆 Récords personales</p>
      {!bestDistance ? (
        <p className="text-sm text-white">Aún no hay carreras registradas.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xl font-semibold text-amber-300">{Number(bestDistance.distance_km)} km</p>
            <p className="text-sm text-white">Carrera más larga</p>
            <p className="text-xs text-slate-300">{shortDate(bestDistance.date)}</p>
          </div>
          <div>
            {bestPace ? (
              <>
                <p className="text-xl font-semibold text-amber-300">
                  {formatPace(bestPace.distance_km, bestPace.duration_seconds)}
                </p>
                <p className="text-sm text-white">Mejor ritmo</p>
                <p className="text-xs text-slate-300">
                  {Number(bestPace.distance_km)} km · {shortDate(bestPace.date)}
                </p>
              </>
            ) : (
              <>
                <p className="text-xl font-semibold text-slate-300">—</p>
                <p className="text-sm text-white">Mejor ritmo</p>
                <p className="text-xs text-slate-300">En carreras de {MIN_PACE_KM} km o más</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function WeeklyPlan() {
  const [plan, setPlan] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('running_plan_days')
      .select('weekday, description')
      .then(({ data, error }) => {
        if (error) {
          setError(error.message)
          return
        }
        const byDay = Object.fromEntries(data.map((d) => [d.weekday, d.description ?? '']))
        setPlan(WEEKDAY_LABELS.map((_, i) => byDay[i] ?? ''))
      })
  }, [])

  async function saveDay(weekday, description) {
    const { error } = await supabase
      .from('running_plan_days')
      .upsert({ weekday, description: description.trim() || null }, { onConflict: 'user_id,weekday' })
    if (error) setError(error.message)
  }

  function updateLocal(i, value) {
    setPlan((prev) => prev.map((v, idx) => (idx === i ? value : v)))
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">
      <p className="mb-3 text-sm font-medium text-white">Plan semanal</p>
      {error && <p className="mb-2 text-sm text-red-400">{error}</p>}
      {plan === null ? (
        <p className="text-sm text-white">Cargando...</p>
      ) : (
        <div className="flex flex-col gap-2">
          {WEEKDAY_LABELS.map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-sm text-white">{label}</span>
              <input
                type="text"
                value={plan[i]}
                placeholder="Ej. 5km ritmo suave"
                onChange={(e) => updateLocal(i, e.target.value)}
                onBlur={(e) => saveDay(i, e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm outline-none transition-shadow focus:border-violet-500 focus:ring-4 focus:ring-violet-500/30"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Carrera() {
  const confirm = useConfirm()
  const [sessions, setSessions] = useState(null)
  const [goals, setGoals] = useState(DEFAULT_GOALS)
  const [expanded, setExpanded] = useState(false)
  const [date, setDate] = useState(todayKey)
  const [distance, setDistance] = useState('')
  const [minutes, setMinutes] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('running_sessions')
      .select('*')
      .order('date', { ascending: false })

    if (error) {
      setError(error.message)
      return
    }
    setSessions(data)
  }

  useEffect(() => {
    load()
    fetchGoals()
      .then(setGoals)
      .catch((err) => setError(err.message))
  }, [])

  async function handleGoalBlur(value) {
    const num = value === '' ? null : Number(value)
    setGoals((g) => ({ ...g, target_weekly_km: num }))
    try {
      await saveGoal('target_weekly_km', num)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const { data: saved, error } = await supabase
      .from('running_sessions')
      .insert({
        date,
        distance_km: Number(distance),
        duration_seconds: Math.round(Number(minutes) * 60),
        notes: notes.trim() || null,
      })
      .select('id')
      .single()

    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    setSavedId(saved.id)
    setDistance('')
    setMinutes('')
    setNotes('')
    load()
  }

  async function handleDelete(id) {
    if (!(await confirm('¿Eliminar esta sesión?'))) return
    const { error } = await supabase.from('running_sessions').delete().eq('id', id)
    if (error) {
      setError(error.message)
      return
    }
    load()
  }

  const records = useMemo(() => findRunRecords(sessions ?? []), [sessions])
  const newRecords = savedId ? records.byId[savedId] : null

  const totalKm = sessions?.reduce((sum, s) => sum + Number(s.distance_km), 0) ?? 0
  const visible = expanded ? sessions : sessions?.slice(0, VISIBLE_LIMIT)
  const remaining = sessions ? sessions.length - VISIBLE_LIMIT : 0

  const mondayKey = toDateKey(mondayOf(new Date()))
  const weekKm = sessions?.reduce((sum, s) => (s.date >= mondayKey ? sum + Number(s.distance_km) : sum), 0) ?? 0
  const weekGoalPercent = goals.target_weekly_km
    ? Math.max(0, Math.min(100, (weekKm / goals.target_weekly_km) * 100))
    : null

  return (
    <div>
      <h1 className="mb-6 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-violet-500">🏃 Carrera</h1>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">
          <p className="text-2xl font-semibold">{sessions?.length ?? '—'}</p>
          <p className="text-sm text-white">Entrenamientos</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">
          <p className="text-2xl font-semibold">{totalKm.toFixed(1)} km</p>
          <p className="text-sm text-white">Distancia total</p>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 p-4 shadow-lg shadow-violet-600/10">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-white">Objetivo semanal</span>
          <div className="flex items-center gap-1 text-sm">
            <input
              type="number"
              step="0.5"
              defaultValue={goals.target_weekly_km ?? ''}
              key={goals.target_weekly_km}
              onBlur={(e) => handleGoalBlur(e.target.value)}
              className="w-20 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-right outline-none transition-shadow focus:border-violet-500 focus:ring-4 focus:ring-violet-500/30"
            />
            <span className="text-white">km</span>
          </div>
        </div>
        {weekGoalPercent != null ? (
          <>
            <ProgressBar percent={weekGoalPercent} />
            <p className="mt-2 text-xs text-white">
              {weekKm.toFixed(1)} / {goals.target_weekly_km} km esta semana
            </p>
          </>
        ) : (
          <p className="text-xs text-white">Sin objetivo definido.</p>
        )}
      </div>

      <div className="mb-6">
        <RecordsCard records={records} />
      </div>

      <div className="mb-6">
        <WeeklyPlan />
      </div>

      <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-white">
          Fecha
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-100 outline-none transition-shadow focus:border-violet-500 focus:ring-4 focus:ring-violet-500/30"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white">
          Km
          <input
            type="number"
            required
            min="0"
            step="0.1"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            placeholder="5.0"
            className="w-24 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-100 outline-none transition-shadow focus:border-violet-500 focus:ring-4 focus:ring-violet-500/30"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white">
          Minutos
          <input
            type="number"
            required
            min="0"
            step="0.1"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            placeholder="28.5"
            className="w-24 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-100 outline-none transition-shadow focus:border-violet-500 focus:ring-4 focus:ring-violet-500/30"
          />
        </label>
        <label className="flex flex-1 flex-col gap-1 text-sm text-white">
          Notas (opcional)
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. rodaje suave"
            className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-100 outline-none transition-shadow focus:border-violet-500 focus:ring-4 focus:ring-violet-500/30"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-violet-600 shadow-sm shadow-violet-600/20 transition-colors px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
      </form>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      {newRecords && (
        <p className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-300">
          🏆 ¡Nuevo récord de {newRecords.map((r) => RECORD_LABELS[r]).join(' y de ')}!
        </p>
      )}

      <h2 className="mb-3 text-sm font-medium text-white">Historial</h2>

      {sessions === null && !error && <p className="text-sm text-white">Cargando...</p>}
      {sessions?.length === 0 && (
        <p className="text-sm text-white">Todavía no has registrado ninguna sesión.</p>
      )}

      <ul className="flex flex-col gap-2">
        {visible?.map((s) => (
          <li
            key={s.id}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 shadow-sm"
          >
            <div>
              <p className="font-medium">
                {new Date(s.date + 'T00:00:00').toLocaleDateString('es-ES', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </p>
              {s.notes && <p className="text-sm text-white">{s.notes}</p>}
              {records.byId[s.id] && (
                <p className="mt-0.5 text-xs font-medium text-amber-300">
                  🏆 Récord de {records.byId[s.id].map((r) => RECORD_LABELS[r]).join(' y de ')}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span>{s.distance_km} km</span>
              <span className="text-white">{formatDuration(s.duration_seconds)}</span>
              <span className="text-white">{formatPace(s.distance_km, s.duration_seconds)}</span>
              <button
                onClick={() => handleDelete(s.id)}
                className="text-white hover:text-red-400"
                aria-label="Eliminar sesión"
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-4 w-full rounded-lg border border-slate-800 py-2.5 text-sm text-white hover:border-slate-600 hover:text-slate-200"
        >
          {expanded ? 'Ver menos' : `Ver todos (${sessions.length})`}
        </button>
      )}
    </div>
  )
}

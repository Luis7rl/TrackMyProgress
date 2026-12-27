import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useConfirm } from '../../context/ConfirmContext'
import { fetchAllWorkoutSets, findRecords } from '../../lib/records'
import { supabase } from '../../lib/supabaseClient'

const SET_TYPE_LABELS = {
  warmup: 'Calentamiento',
  failure: 'Fallo',
  dropset: 'Dropset',
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function WorkoutDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const confirm = useConfirm()
  const [workout, setWorkout] = useState(null)
  const [sets, setSets] = useState([])
  const [records, setRecords] = useState({})
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      const [{ data: w, error: wErr }, { data: s, error: sErr }] = await Promise.all([
        supabase.from('workouts').select('*').eq('id', id).single(),
        supabase
          .from('workout_sets')
          .select('*')
          .eq('workout_id', id)
          .order('order_index', { ascending: true }),
      ])

      if (!active) return
      if (wErr || sErr) {
        setError((wErr || sErr).message)
        return
      }
      setWorkout(w)
      setSets(s)

      // Los récords se calculan contra todo el historial de esos ejercicios.
      // Si falla, el detalle se ve igual, solo sin las marcas de récord.
      try {
        const names = [...new Set(s.map((x) => x.exercise_name))]
        if (names.length === 0) return
        const history = await fetchAllWorkoutSets(names)
        if (!active) return
        const thisWorkout = {}
        findRecords(history)
          .filter((r) => r.workoutId === id)
          .forEach((r) => {
            thisWorkout[r.exercise] = r
          })
        setRecords(thisWorkout)
      } catch {
        // sin marcas de récord
      }
    }

    load()
    return () => {
      active = false
    }
  }, [id])

  async function handleDelete() {
    if (!(await confirm('¿Eliminar este entrenamiento? No se puede deshacer.'))) return
    setDeleting(true)
    const { error } = await supabase.from('workouts').delete().eq('id', id)
    setDeleting(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate('/deporte/gimnasio')
  }

  if (error) return <p className="text-sm text-red-400">{error}</p>
  if (!workout) return <p className="text-sm text-white">Cargando...</p>

  const grouped = sets.reduce((acc, s) => {
    ;(acc[s.exercise_name] ??= []).push(s)
    return acc
  }, {})

  return (
    <div>
      <Link to="/deporte/gimnasio" className="mb-4 inline-block text-sm text-violet-500 hover:underline">
        ← Gimnasio
      </Link>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-violet-500">
            {new Date(workout.date + 'T00:00:00').toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </h1>
          {workout.notes && <p className="mt-1 text-sm text-white">{workout.notes}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/deporte/gimnasio/${id}/editar`}
            className="rounded-lg px-3 py-1.5 text-sm text-white hover:bg-slate-800 hover:text-slate-100"
          >
            Editar
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg px-3 py-1.5 text-sm text-red-400 hover:bg-red-950 disabled:opacity-50"
          >
            Eliminar
          </button>
        </div>
      </div>

      {Object.keys(records).length > 0 && (
        <p className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-300">
          🏆 ¡Batiste {Object.keys(records).length} {Object.keys(records).length === 1 ? 'récord' : 'récords'} en este
          entrenamiento!
        </p>
      )}

      <div className="flex flex-col gap-4">
        {Object.entries(grouped).map(([exerciseName, exSets]) => (
          <div key={exerciseName} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="font-medium">{exerciseName}</h2>
              {records[exerciseName] && (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-300">
                  🏆 Récord: {records[exerciseName].weight} kg × {records[exerciseName].reps}
                </span>
              )}
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-white">
                  <th className="w-10 font-normal">Serie</th>
                  <th className="font-normal">Reps</th>
                  <th className="font-normal">Peso</th>
                  <th className="font-normal">Detalles</th>
                </tr>
              </thead>
              <tbody>
                {exSets.map((s) => {
                  const isCardio = s.reps == null && s.weight_kg == null
                  return (
                    <tr key={s.id} className="border-t border-slate-800/60">
                      <td className="py-1.5 text-white">{s.set_number}</td>
                      <td className="py-1.5">
                        {isCardio
                          ? s.duration_seconds
                            ? formatDuration(s.duration_seconds)
                            : '—'
                          : (s.reps ?? '—')}
                      </td>
                      <td className="py-1.5">
                        {isCardio
                          ? s.distance_km
                            ? `${s.distance_km} km`
                            : '—'
                          : s.weight_kg != null
                            ? `${s.weight_kg} kg`
                            : '—'}
                      </td>
                      <td className="py-1.5 text-white">
                        <div className="flex flex-wrap gap-1">
                          {s.set_type && s.set_type !== 'normal' && (
                            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-xs font-medium text-violet-300">
                              {SET_TYPE_LABELS[s.set_type] ?? s.set_type}
                            </span>
                          )}
                          {s.rpe != null && (
                            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-xs font-medium text-violet-300">
                              RPE {s.rpe}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  )
}

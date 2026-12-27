import { supabase } from './supabaseClient'

const PAGE_SIZE = 1000

// Supabase limita cada select a 1000 filas por defecto: paginamos para no
// perder series en historiales largos (ej. Hevy). `exerciseNames` es opcional.
export async function fetchAllWorkoutSets(exerciseNames) {
  let from = 0
  let all = []
  for (;;) {
    let query = supabase
      .from('workout_sets')
      .select('workout_id, exercise_name, weight_kg, reps, workouts(date)')
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)
    if (exerciseNames) query = query.in('exercise_name', exerciseNames)
    const { data, error } = await query
    if (error) throw error
    all = all.concat(data)
    if (data.length < PAGE_SIZE) break
    from += PAGE_SIZE
  }
  return all
}

// Un récord es la mejor serie (peso × reps) de un entrenamiento cuando supera a
// todas las series anteriores del mismo ejercicio. La primera vez que se hace un
// ejercicio no cuenta: solo fija la referencia. Devuelve los récords del más
// reciente al más antiguo.
export function findRecords(sets) {
  const byExercise = {}
  for (const s of sets) {
    if (s.weight_kg == null || !s.reps || !s.workouts?.date) continue
    const sessions = (byExercise[s.exercise_name] ??= {})
    const volume = s.weight_kg * s.reps
    const current = sessions[s.workout_id]
    if (!current || volume > current.volume) {
      sessions[s.workout_id] = {
        workoutId: s.workout_id,
        date: s.workouts.date,
        weight: s.weight_kg,
        reps: s.reps,
        volume,
      }
    }
  }

  const records = []
  for (const [exercise, sessions] of Object.entries(byExercise)) {
    const ordered = Object.values(sessions).sort(
      (a, b) => a.date.localeCompare(b.date) || a.workoutId.localeCompare(b.workoutId),
    )
    let best = ordered[0]
    for (const session of ordered.slice(1)) {
      if (session.volume > best.volume) {
        records.push({ exercise, ...session, previous: { weight: best.weight, reps: best.reps } })
        best = session
      }
    }
  }

  return records.sort((a, b) => b.date.localeCompare(a.date))
}

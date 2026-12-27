import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { mondayOf, toDateKey } from '../lib/dates'
import { fetchSharedProgress } from '../lib/sharing'
import { computeBestStreak, computeWeekStreak } from '../lib/streaks'

const fmtDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

function Section({ title, children }) {
  return (
    <section className="mb-6">
      <h2 className="mb-3 text-sm font-medium text-white">{title}</h2>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm">{children}</div>
    </section>
  )
}

function Stat({ value, label }) {
  return (
    <div>
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-xs text-slate-300">{label}</p>
    </div>
  )
}

function Rows({ rows }) {
  return (
    <ul className="mt-3 flex flex-col gap-1.5 border-t border-slate-800 pt-3 text-sm">
      {rows.map((r) => (
        <li key={r.key} className="flex justify-between">
          <span className="text-slate-300">{r.left}</span>
          <span className="font-medium">{r.right}</span>
        </li>
      ))}
    </ul>
  )
}

export default function AmigoProgreso() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchSharedProgress(id)
      .then((d) => active && setData(d))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [id])

  const gym = useMemo(() => {
    if (!data?.gym) return null
    const dates = data.gym.workout_dates
    const mondayKey = toDateKey(mondayOf(new Date()))
    return {
      total: dates.length,
      streak: computeWeekStreak(dates),
      best: computeBestStreak(dates),
      thisWeek: dates.filter((d) => d >= mondayKey).length,
    }
  }, [data])

  return (
    <div>
      <Link to="/amigos" className="mb-4 inline-block text-sm text-violet-500 hover:underline">
        ← Amigos
      </Link>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!data && !error && <p className="text-sm text-white">Cargando...</p>}

      {data && (
        <>
          <h1 className="mb-1 text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-violet-500">
            👤 {data.username}
          </h1>
          <p className="mb-6 text-xs uppercase tracking-wider text-slate-300">
            Solo lectura · solo lo que comparte contigo
          </p>

          {gym && (
            <div className="mb-6 flex flex-col items-center rounded-2xl border border-violet-500/40 bg-gradient-to-b from-violet-600/20 via-slate-900/50 to-slate-900/50 px-6 py-6 text-center shadow-lg shadow-violet-600/10">
              <span className="text-6xl" style={{ filter: gym.streak ? 'none' : 'grayscale(1) opacity(0.5)' }}>
                🔥
              </span>
              <p className="mt-2 text-5xl font-extrabold text-violet-400">{gym.streak}</p>
              <p className="text-sm font-bold uppercase tracking-wider text-violet-300">
                {gym.streak === 1 ? 'Semana seguida entrenando' : 'Semanas seguidas entrenando'}
              </p>
              <p className="mt-3 text-xs uppercase tracking-wider text-violet-300/80">
                Mejor racha: {gym.best} · {gym.thisWeek} {gym.thisWeek === 1 ? 'entreno' : 'entrenos'} esta semana
              </p>
            </div>
          )}

          {data.gym && (
            <Section title="🏋️ Gimnasio">
              <Stat value={gym.total} label="Entrenamientos totales" />
              {data.gym.recent.length > 0 && (
                <Rows
                  rows={data.gym.recent.map((r) => ({
                    key: r.date + r.sets,
                    left: fmtDate(r.date),
                    right: `${r.sets} series`,
                  }))}
                />
              )}
            </Section>
          )}

          {data.running && (
            <Section title="🏃 Carrera">
              <div className="grid grid-cols-2 gap-3">
                <Stat value={data.running.sessions} label="Salidas" />
                <Stat value={`${Number(data.running.km).toFixed(1)} km`} label="Recorridos" />
              </div>
              {data.running.recent.length > 0 && (
                <Rows
                  rows={data.running.recent.map((r) => ({
                    key: r.date + r.distance_km,
                    left: fmtDate(r.date),
                    right: `${Number(r.distance_km).toFixed(1)} km · ${Math.round(r.duration_seconds / 60)} min`,
                  }))}
                />
              )}
            </Section>
          )}

          {data.steps && (
            <Section title="👟 Pasos">
              <Stat value={Number(data.steps.total).toLocaleString('es-ES')} label="Pasos totales" />
              {data.steps.days.length > 0 && (
                <Rows
                  rows={data.steps.days.map((r) => ({
                    key: r.date,
                    left: fmtDate(r.date),
                    right: r.steps.toLocaleString('es-ES'),
                  }))}
                />
              )}
            </Section>
          )}

          {data.study && (
            <Section title="📚 Estudio">
              <Stat value={`${Math.round((data.study.minutes_total / 60) * 10) / 10} h`} label="Horas estudiadas" />
              {data.study.days.length > 0 && (
                <Rows
                  rows={data.study.days.map((r) => ({
                    key: r.date,
                    left: fmtDate(r.date),
                    right: `${Math.round((r.minutes / 60) * 10) / 10} h`,
                  }))}
                />
              )}
            </Section>
          )}

          {data.weight && data.weight.length > 0 && (
            <Section title="⚖️ Peso">
              <Stat value={`${Number(data.weight[0].weight_kg)} kg`} label={`Último registro (${fmtDate(data.weight[0].date)})`} />
              {data.weight.length > 1 && (
                <Rows
                  rows={data.weight.slice(0, 8).map((r) => ({
                    key: r.date,
                    left: fmtDate(r.date),
                    right: `${Number(r.weight_kg)} kg`,
                  }))}
                />
              )}
            </Section>
          )}

          {data.diet && data.diet.length > 0 && (
            <Section title="🍎 Dieta">
              <Stat
                value={`${Math.round(data.diet.reduce((s, d) => s + d.calories, 0) / data.diet.length).toLocaleString('es-ES')} kcal`}
                label={`Media de los últimos ${data.diet.length} días`}
              />
              <Rows
                rows={data.diet.slice(0, 7).map((r) => ({
                  key: r.date,
                  left: fmtDate(r.date),
                  right: `${r.calories.toLocaleString('es-ES')} kcal`,
                }))}
              />
            </Section>
          )}
        </>
      )}
    </div>
  )
}

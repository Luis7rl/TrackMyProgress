import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listSharedWithMe } from '../lib/sharing'

export default function Amigos() {
  const [people, setPeople] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listSharedWithMe()
      .then(setPeople)
      .catch((err) => {
        setError(err.message)
        setPeople([])
      })
  }, [])

  return (
    <div>
      <Link to="/" className="mb-4 inline-block text-sm text-violet-500 hover:underline">
        ← Inicio
      </Link>

      <h1 className="mb-2 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-violet-500">
        👥 Amigos
      </h1>
      <p className="mb-6 text-sm text-slate-300">
        Personas que han decidido compartir su progreso contigo. Solo puedes verlo, no modificarlo.
      </p>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
      {people === null && <p className="text-sm text-white">Cargando...</p>}

      {people?.length === 0 && !error && (
        <p className="text-sm text-white">
          Nadie ha compartido su progreso contigo todavía. Pídeles que te añadan en Ajustes → Compartir mi progreso.
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {people?.map((p) => (
          <li key={p.owner_id}>
            <Link
              to={`/amigos/${p.owner_id}`}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 shadow-sm hover:border-violet-500/50"
            >
              <span className="font-medium">👤 {p.username}</span>
              <span className="text-sm text-violet-400">Ver progreso →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

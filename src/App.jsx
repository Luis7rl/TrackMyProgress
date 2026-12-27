import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminRoute from './components/AdminRoute'
import DeporteLayout from './components/DeporteLayout'
import EstudioLayout from './components/EstudioLayout'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import AmigoProgreso from './pages/AmigoProgreso'
import Amigos from './pages/Amigos'
import Calendario from './pages/Calendario'
import Dashboard from './pages/Dashboard'
import Carrera from './pages/deporte/Carrera'
import ExerciseProgress from './pages/deporte/ExerciseProgress'
import Fisico from './pages/deporte/Fisico'
import Gimnasio from './pages/deporte/Gimnasio'
import ImportHevy from './pages/deporte/ImportHevy'
import Pasos from './pages/deporte/Pasos'
import WorkoutDetail from './pages/deporte/WorkoutDetail'
import WorkoutEdit from './pages/deporte/WorkoutEdit'
import WorkoutNew from './pages/deporte/WorkoutNew'
import Ajustes from './pages/Ajustes'
import Dieta from './pages/Dieta'
import Recompensas from './pages/Recompensas'
import Horario from './pages/estudio/Horario'
import Notas from './pages/estudio/Notas'
import Sesiones from './pages/estudio/Sesiones'
import ForgotPassword from './pages/ForgotPassword'
import Login from './pages/Login'
import Logros from './pages/Logros'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/logros" element={<Logros />} />
            <Route path="/amigos" element={<Amigos />} />
            <Route path="/amigos/:id" element={<AmigoProgreso />} />

            <Route path="/deporte" element={<DeporteLayout />}>
              <Route index element={<Navigate to="gimnasio" replace />} />
              <Route path="gimnasio" element={<Gimnasio />} />
              <Route path="gimnasio/nuevo" element={<WorkoutNew />} />
              <Route path="gimnasio/importar" element={<ImportHevy />} />
              <Route path="gimnasio/ejercicio/:name" element={<ExerciseProgress />} />
              <Route path="gimnasio/:id" element={<WorkoutDetail />} />
              <Route path="gimnasio/:id/editar" element={<WorkoutEdit />} />
              <Route path="carrera" element={<Carrera />} />
              <Route path="pasos" element={<Pasos />} />
              <Route path="fisico" element={<Fisico />} />
            </Route>

            <Route path="/dieta" element={<Dieta />} />

            <Route path="/estudio" element={<EstudioLayout />}>
              <Route index element={<Navigate to="horario" replace />} />
              <Route path="horario" element={<Horario />} />
              <Route path="notas" element={<Notas />} />
              <Route path="sesiones" element={<Sesiones />} />
            </Route>

            <Route path="/calendario" element={<Calendario />} />
            <Route path="/ajustes" element={<Ajustes />} />

            <Route element={<AdminRoute />}>
              <Route path="/recompensas" element={<Recompensas />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

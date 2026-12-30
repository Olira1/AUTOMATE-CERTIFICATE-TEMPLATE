import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './providers/AuthProvider'
import AppShell from './layouts/AppShell'
import LandingPage from '../features/auth/LandingPage'
import PhaseOneDashboard from '../features/dashboard/PhaseOneDashboard'
import CertificateVerificationPage from '../features/verification/CertificateVerificationPage'
import { roleHome } from '../hooks/useRoleRoute'
import type { UserRole } from '../types/domain'

function RequireRole({ allowed }: { allowed?: UserRole[] }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/" replace />
  if (allowed && !allowed.includes(user.role)) return <Navigate to={roleHome[user.role]} replace />
  return <Outlet />
}

function PortalIndex() {
  const { user } = useAuth()
  return user ? <Navigate to={roleHome[user.role]} replace /> : <Navigate to="/" replace />
}

export default function App() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/verify" element={<CertificateVerificationPage />} />
    <Route path="/verify/:certificateNumber" element={<CertificateVerificationPage />} />
    <Route element={<RequireRole />}>
      <Route element={<AppShell />}>
        <Route path="/system/dashboard" element={<RequireRole allowed={['system_admin']} />}><Route index element={<PhaseOneDashboard />} /></Route>
        <Route path="/center/dashboard" element={<RequireRole allowed={['fashion_admin']} />}><Route index element={<PhaseOneDashboard />} /></Route>
        <Route path="/student/dashboard" element={<RequireRole allowed={['student']} />}><Route index element={<PhaseOneDashboard />} /></Route>
      </Route>
    </Route>
    <Route path="/portal" element={<PortalIndex />} />
    <Route path="*" element={<Navigate to="/portal" replace />} />
  </Routes>
}

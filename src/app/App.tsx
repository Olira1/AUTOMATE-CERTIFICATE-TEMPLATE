import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './providers/AuthProvider'
import AppShell from './layouts/AppShell'
import LandingPage from '../features/auth/LandingPage'
import PhaseOneDashboard from '../features/dashboard/PhaseOneDashboard'
import CertificateVerificationPage from '../features/verification/CertificateVerificationPage'
import SystemAdminDashboard from '../features/system-admin/SystemAdminDashboard'
import SystemUsersPage from '../features/system-admin/SystemUsersPage'
import SystemConfigurationPage from '../features/system-admin/SystemConfigurationPage'
import SystemAuditPage from '../features/system-admin/SystemAuditPage'
import SystemSecurityPage from '../features/system-admin/SystemSecurityPage'
import SystemBackupPage from '../features/system-admin/SystemBackupPage'
import SystemProfilePage from '../features/system-admin/SystemProfilePage'
import CenterDashboard from '../features/fashion-admin/CenterDashboard'
import CenterInstitutionPage from '../features/fashion-admin/CenterInstitutionPage'
import StudentsPage from '../features/fashion-admin/StudentsPage'
import TrainingProgramsPage from '../features/fashion-admin/TrainingProgramsPage'
import TrainingCompletionPage from '../features/fashion-admin/TrainingCompletionPage'
import FeeManagementPage from '../features/fashion-admin/FeeManagementPage'
import CertificateManagementPage from '../features/fashion-admin/CertificateManagementPage'
import CenterVerificationPage from '../features/fashion-admin/CenterVerificationPage'
import CenterReportsPage from '../features/fashion-admin/CenterReportsPage'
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
    <Route element={<RequireRole allowed={['system_admin']} />}>
      <Route element={<AppShell />}>
        <Route path="/system/dashboard" element={<SystemAdminDashboard />} />
        <Route path="/system/users" element={<SystemUsersPage />} />
        <Route path="/system/configuration" element={<SystemConfigurationPage />} />
        <Route path="/system/audit" element={<SystemAuditPage />} />
        <Route path="/system/security" element={<SystemSecurityPage />} />
        <Route path="/system/backup" element={<SystemBackupPage />} />
        <Route path="/system/profile" element={<SystemProfilePage />} />
      </Route>
    </Route>
    <Route element={<RequireRole allowed={['fashion_admin']} />}>
      <Route element={<AppShell />}>
        <Route path="/center/dashboard" element={<CenterDashboard />} />
        <Route path="/center/institution" element={<CenterInstitutionPage />} />
        <Route path="/center/settings" element={<CenterInstitutionPage />} />
        <Route path="/center/students" element={<StudentsPage />} />
        <Route path="/center/programs" element={<TrainingProgramsPage />} />
        <Route path="/center/completion" element={<TrainingCompletionPage />} />
        <Route path="/center/fees" element={<FeeManagementPage />} />
        <Route path="/center/certificates" element={<CertificateManagementPage />} />
        <Route path="/center/verification" element={<CenterVerificationPage />} />
        <Route path="/center/reports" element={<CenterReportsPage />} />
      </Route>
    </Route>
    <Route element={<RequireRole allowed={['student']} />}>
      <Route element={<AppShell />}>
        <Route path="/student/dashboard" element={<PhaseOneDashboard />} />
      </Route>
    </Route>
    <Route path="/portal" element={<PortalIndex />} />
    <Route path="*" element={<Navigate to="/portal" replace />} />
  </Routes>
}

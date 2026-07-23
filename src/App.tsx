import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { AppShell } from '@/components/layout/AppShell'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CustomersPage } from '@/pages/CustomersPage'
import { AppointmentsPage } from '@/pages/AppointmentsPage'
import { BillingPage } from '@/pages/BillingPage'
import { InventoryPage } from '@/pages/InventoryPage'
import { EmployeesPage } from '@/pages/EmployeesPage'
import { TasksPage } from '@/pages/TasksPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { TeamPage } from '@/pages/TeamPage'
import { SuperAdminPage } from '@/pages/SuperAdminPage'
import { LeadsPage } from '@/pages/LeadsPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { ProposalsPage } from '@/pages/ProposalsPage'
import { SupportPage } from '@/pages/SupportPage'
import { AMCPage } from '@/pages/AMCPage'
import { MembersPage } from '@/pages/MembersPage'
import { EventsPage } from '@/pages/EventsPage'
import { DonorsPage } from '@/pages/DonorsPage'
import { CampaignsPage } from '@/pages/CampaignsPage'
import { PublicRegisterPage } from '@/pages/public/PublicRegisterPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        {/* Fully public — no auth required */}
        <Route path="/r/:slug" element={<PublicRegisterPage />} />

        <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="admin" element={<SuperAdminPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/:section" element={<SettingsPage />} />
          {/* Development Company modules */}
          <Route path="leads" element={<LeadsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="proposals" element={<ProposalsPage />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="amc" element={<AMCPage />} />
          {/* NGO modules */}
          <Route path="members" element={<MembersPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="donors" element={<DonorsPage />} />
          {/* Campaigns — available to all industries */}
          <Route path="campaigns" element={<CampaignsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { PageLoader } from './components/ui/LoadingSpinner';

// Layouts
import { PortalLayout } from './components/layout/PortalLayout';
import { FirmLayout } from './components/layout/FirmLayout';

// Auth
import { LoginPage } from './features/auth/LoginPage';

// Client Portal
import { PortalDashboard } from './features/portal/PortalDashboard';
import { PortalDocuments } from './features/portal/PortalDocuments';
import { PortalTasks } from './features/portal/PortalTasks';
import { PortalMessages } from './features/portal/PortalMessages';
import { PortalTimeline } from './features/portal/PortalTimeline';
import { PortalIntake } from './features/portal/PortalIntake';

// Firm Dashboard
import { FirmDashboard } from './features/firm/FirmDashboard';
import { FirmCases } from './features/firm/FirmCases';
import { FirmCaseDetail } from './features/firm/FirmCaseDetail';
import { FirmTeam } from './features/firm/FirmTeam';
import { FirmDeadlines } from './features/firm/FirmDeadlines';
import { FirmSettings } from './features/firm/FirmSettings';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, loading } = useAuthStore();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'client' ? '/portal/dashboard' : '/firm/dashboard'} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const { checkSession, loading, user } = useAuthStore();

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  if (loading) return <PageLoader />;

  return (
    <Routes>
      {/* Login */}
      <Route path="/login" element={<LoginPage />} />

      {/* Client Portal */}
      <Route
        path="/portal"
        element={
          <ProtectedRoute allowedRoles={['client']}>
            <PortalLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<PortalDashboard />} />
        <Route path="documents" element={<PortalDocuments />} />
        <Route path="tasks" element={<PortalTasks />} />
        <Route path="messages" element={<PortalMessages />} />
        <Route path="timeline" element={<PortalTimeline />} />
        <Route path="intake" element={<PortalIntake />} />
      </Route>

      {/* Firm Dashboard */}
      <Route
        path="/firm"
        element={
          <ProtectedRoute allowedRoles={['attorney', 'paralegal', 'admin']}>
            <FirmLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<FirmDashboard />} />
        <Route path="cases" element={<FirmCases />} />
        <Route path="cases/:id" element={<FirmCaseDetail />} />
        <Route path="team" element={<FirmTeam />} />
        <Route path="deadlines" element={<FirmDeadlines />} />
        <Route path="settings" element={<FirmSettings />} />
      </Route>

      {/* Root redirect */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={user.role === 'client' ? '/portal/dashboard' : '/firm/dashboard'} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

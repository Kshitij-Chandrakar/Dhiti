import { Navigate, Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AdminLayout } from '../components/admin/AdminLayout'
import { AdminRoute } from '../components/admin/AdminRoute'
import { AppShell } from '../components/app/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { ChatPage } from '../pages/ChatPage'
import { DocumentsPage } from '../pages/DocumentsPage'
import { LandingPage } from '../pages/LandingPage'
import { SettingsPage } from '../pages/SettingsPage'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminPlaceholderPage } from '../pages/admin/AdminPlaceholderPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { RegisterPage } from '../pages/auth/RegisterPage'

function AuthRedirect({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/app" replace /> : children
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public auth routes stay outside the main app shell. */}
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          <AuthRedirect>
            <LoginPage />
          </AuthRedirect>
        }
      />
      <Route
        path="/register"
        element={
          <AuthRedirect>
            <RegisterPage />
          </AuthRedirect>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <AuthRedirect>
            <ForgotPasswordPage />
          </AuthRedirect>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        {/* Main logged-in workspace routes. */}
        <Route path="/app" element={<ChatPage />} />
        <Route path="/chat" element={<Navigate to="/app" replace />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/appearance" element={<SettingsPage />} />
        <Route path="/settings/memory" element={<SettingsPage />} />
      </Route>
      <Route
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        {/* Admin pages use a separate layout and role guard. */}
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/analytics" element={<AdminPlaceholderPage title="Analytics" />} />
        <Route path="/admin/documents" element={<AdminPlaceholderPage title="Admin Documents" />} />
        <Route path="/admin/settings" element={<AdminPlaceholderPage title="Admin Settings" />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

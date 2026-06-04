import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'

export function ProtectedRoute({ children }) {
  const location = useLocation()
  const { isAuthenticated, isInitializing } = useAuth()

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-ink-900">
        <div className="glass-card rounded-3xl px-8 py-6 text-sm font-medium text-[#5f547f] shadow-card">
          Verifying your session...
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}

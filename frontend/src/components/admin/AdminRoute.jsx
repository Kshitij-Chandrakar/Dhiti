import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

export function AdminRoute({ children }) {
  const { user, isAuthenticated, isInitializing } = useAuth()
  const navigate = useNavigate()

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (!isInitializing && isAuthenticated && !isAdmin) {
      const timeoutId = window.setTimeout(() => {
        navigate('/chat', { replace: true })
      }, 1100)

      return () => window.clearTimeout(timeoutId)
    }

    return undefined
  }, [isAdmin, isAuthenticated, isInitializing, navigate])

  if (isInitializing) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8FAFC] text-[#111827]">
        <div className="rounded-[24px] border border-[#E5E7EB] bg-white px-6 py-4 text-sm font-semibold shadow-[0_24px_70px_-48px_rgba(17,24,39,0.42)]">
          Verifying admin access...
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8FAFC] px-4">
        <div
          role="status"
          aria-live="polite"
          className="flex max-w-md items-start gap-3 rounded-[22px] border border-[#FECACA] bg-white p-5 text-[#991B1B] shadow-[0_28px_80px_-54px_rgba(239,68,68,0.65)]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FEF2F2] text-[#EF4444]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold text-[#111827]">Admin access required</p>
            <p className="mt-1 text-sm leading-6 text-[#6B7280]">
              You do not have permission to view Dhiti Admin. Redirecting you back to chat.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return children
}

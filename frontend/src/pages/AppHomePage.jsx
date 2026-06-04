import { Link, useNavigate } from 'react-router-dom'

import { BrandMark } from '../components/branding/BrandMark'
import { GradientBackdrop } from '../components/layout/GradientBackdrop'
import { useAuth } from '../contexts/AuthContext'

export function AppHomePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <GradientBackdrop>
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8 sm:px-10">
        <header className="flex items-center justify-between rounded-full border border-white/70 bg-white/80 px-4 py-3 shadow-sm">
          <BrandMark compact />
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[#d8c4fd] bg-white px-4 py-2 text-sm font-semibold text-[#4f4277]">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[#e6d4ff] bg-white px-4 py-2 text-sm font-semibold text-[#624e98] transition hover:border-[#bfa1f4] hover:bg-[#fbf8ff]"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mt-12 rounded-[2rem] border border-white/70 bg-white/85 px-8 py-10 shadow-card sm:px-10">
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">
            Frontend foundation is ready.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#655884]">
            Routing, auth context, axios client, and protected access are all wired. Chat screens and admin dashboard
            UI are intentionally pending for upcoming phases.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#e8d8ff] bg-[#faf6ff] p-4">
              <h2 className="font-semibold text-[#3f2f68]">Authenticated Session</h2>
              <p className="mt-2 text-sm text-[#6f6091]">
                Current user: <span className="font-semibold">{user?.username ?? 'Unknown'}</span>
              </p>
            </div>
            <div className="rounded-2xl border border-[#ffe0f1] bg-[#fff8fc] p-4">
              <h2 className="font-semibold text-[#3f2f68]">Next UI Scope</h2>
              <p className="mt-2 text-sm text-[#6f6091]">Conversation/chat flows and admin dashboard views.</p>
            </div>
          </div>

          <Link
            to="/"
            className="mt-8 inline-flex rounded-full border border-[#d8c4fd] bg-white px-5 py-2.5 text-sm font-semibold text-[#4f4277] transition hover:border-[#bfa1f4] hover:bg-[#fbf8ff]"
          >
            Back to landing
          </Link>
        </main>
      </div>
    </GradientBackdrop>
  )
}

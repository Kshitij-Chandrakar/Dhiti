import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Bell,
  ChevronDown,
  Command,
  FileText,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'
import { getInitials } from '../../lib/adminApi'

const navItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Documents', to: '/admin/documents', icon: FileText },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const accountMenuRef = useRef(null)
  const displayName = user?.username || user?.name || user?.email?.split('@')[0] || 'Admin User'
  const email = user?.email || 'admin@dhiti.ai'
  const initials = getInitials(email)
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return undefined
    }

    const handlePointerDown = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setIsAccountMenuOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isAccountMenuOpen])

  const navigateFromAccountMenu = (to) => {
    setIsAccountMenuOpen(false)
    navigate(to)
  }

  const handleLogout = () => {
    setIsAccountMenuOpen(false)
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f8f8f6] text-[#16202d]">
      <header className="sticky top-0 z-40 h-[76px] border-b border-[#e8e2d8] bg-[#f8f8f6]/92 shadow-[0_14px_32px_-28px_rgba(22,28,38,0.18)] backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-5">
            <NavLink to="/admin" className="flex shrink-0 items-center gap-3" aria-label="Dhiti Admin dashboard">
              <span className="grid h-10 w-10 place-items-center rounded-[18px] border border-[#d8e3f5] bg-[#3559d8] text-sm font-bold text-white shadow-[0_14px_28px_-20px_rgba(53,89,216,0.42)]">
                D
              </span>
              <span
                className="hidden text-[1.15rem] font-semibold tracking-[-0.03em] text-[#16202d] sm:inline"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Dhiti Admin
              </span>
            </NavLink>

            <nav className="hidden items-center gap-2 lg:flex" aria-label="Admin navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'border-[#d7e1f4] bg-[#eef3ff] text-[#3559d8] shadow-[0_12px_24px_-22px_rgba(53,89,216,0.28)]'
                        : 'border-transparent bg-transparent text-[#556274] hover:border-[#e4e8ef] hover:bg-white/78 hover:text-[#16202d]'
                    }`
                  }
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="hidden h-11 min-w-[240px] items-center gap-2 rounded-full border border-[#e3e7ee] bg-white/88 px-4 text-left text-sm font-medium text-[#667281] shadow-[0_12px_24px_-24px_rgba(22,28,38,0.18)] transition hover:border-[#d7e1f4] hover:bg-white md:inline-flex"
              aria-label="Open admin search"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search system...
              <span className="ml-auto hidden items-center gap-1 rounded-full border border-[#eceff4] bg-[#fbfcfe] px-2 py-1 text-[11px] font-semibold text-[#8a95a3] xl:inline-flex">
                <Command className="h-3 w-3" aria-hidden="true" /> K
              </span>
            </button>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-transparent text-[#16202d] transition hover:border-[#e4e8ef] hover:bg-white hover:shadow-[0_10px_20px_-20px_rgba(22,28,38,0.22)]"
              aria-label="Open notifications"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                className="flex h-11 items-center gap-2 rounded-full border border-[#e3e7ee] bg-white px-2 pl-2 shadow-[0_12px_24px_-24px_rgba(22,28,38,0.18)] transition hover:border-[#d7e1f4] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12"
                aria-label="Open admin account menu"
                aria-haspopup="menu"
                aria-expanded={isAccountMenuOpen}
                onClick={() => setIsAccountMenuOpen((current) => !current)}
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#2b3f8f] text-xs font-bold text-white">
                  {initials}
                </span>
                <ChevronDown
                  className={`hidden h-4 w-4 text-[#6b7786] transition-transform sm:block ${
                    isAccountMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isAccountMenuOpen ? (
                  <motion.div
                    role="menu"
                    aria-label="Admin account menu"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[280px] max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-[24px] border border-[#e6e0d6] bg-[#fffdfa] shadow-[0_24px_56px_-30px_rgba(22,28,38,0.22)]"
                  >
                    <div className="flex items-center gap-3 px-4 py-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#d8e3f5] bg-[#3559d8] text-sm font-bold text-white shadow-[0_14px_28px_-22px_rgba(53,89,216,0.34)]">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#16202d]">{displayName}</p>
                        <p className="truncate text-xs text-[#667281]">{email}</p>
                      </div>
                    </div>

                    <div className="h-px bg-[#ebe5db]" />

                    <div className="p-2">
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-[#4f5d6c] transition hover:bg-[#eef3ff] hover:text-[#3559d8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12"
                        onClick={() => navigateFromAccountMenu('/app')}
                      >
                        <Sparkles className="h-4 w-4 text-[#3559d8]" aria-hidden="true" />
                        Dhiti Workspace
                      </button>

                      {isAdmin ? (
                        <button
                          type="button"
                          role="menuitem"
                          className="mt-1 flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-[#4f5d6c] transition hover:bg-[#eef3ff] hover:text-[#3559d8] focus:outline-none focus:ring-4 focus:ring-[#3559d8]/12"
                          onClick={() => navigateFromAccountMenu('/admin')}
                        >
                          <LayoutDashboard className="h-4 w-4 text-[#3559d8]" aria-hidden="true" />
                          Admin Dashboard
                        </button>
                      ) : null}
                    </div>

                    <div className="h-px bg-[#ebe5db]" />

                    <div className="p-2">
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-[#a45454] transition hover:bg-[#fff3f0] focus:outline-none focus:ring-4 focus:ring-[#b86a6a]/12"
                        onClick={handleLogout}
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <div className="border-b border-[#e8e2d8] bg-[#f8f8f6]/88 px-3 py-2 lg:hidden">
        <nav className="mx-auto flex max-w-[1500px] gap-2 overflow-x-auto app-scrollbar" aria-label="Admin mobile navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'border-[#d7e1f4] bg-[#eef3ff] text-[#3559d8]'
                    : 'border-transparent text-[#556274] hover:border-[#e4e8ef] hover:bg-white'
                }`
              }
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}

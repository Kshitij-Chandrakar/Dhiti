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
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827]">
      <header className="sticky top-0 z-40 h-[72px] border-b border-[#E5E7EB]/80 bg-white/82 shadow-[0_8px_30px_-24px_rgba(17,24,39,0.42)] backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-5">
            <NavLink to="/admin" className="flex shrink-0 items-center gap-3" aria-label="Dhiti Admin dashboard">
              <span className="grid h-10 w-10 place-items-center rounded-[18px] bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-sm font-black text-white shadow-[0_18px_34px_-18px_rgba(139,92,246,0.8)]">
                D
              </span>
              <span className="hidden text-base font-black tracking-[-0.02em] text-[#111827] sm:inline">
                Dhiti Admin
              </span>
            </NavLink>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Admin navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#F4F0FF] text-[#6D28D9]'
                        : 'text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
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
              className="hidden h-11 min-w-[220px] items-center gap-2 rounded-[18px] border border-[#EDE9FE] bg-[#F7F2FF] px-4 text-left text-sm font-medium text-[#6B7280] transition hover:border-[#DDD6FE] hover:bg-white md:inline-flex"
              aria-label="Open admin search"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search system...
              <span className="ml-auto hidden items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-[#9CA3AF] xl:inline-flex">
                <Command className="h-3 w-3" aria-hidden="true" /> K
              </span>
            </button>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-[18px] border border-transparent text-[#111827] transition hover:border-[#E5E7EB] hover:bg-white hover:shadow-sm"
              aria-label="Open notifications"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                className="flex h-11 items-center gap-2 rounded-[18px] border border-[#E5E7EB] bg-white px-2 pl-2 shadow-sm transition hover:border-[#DDD6FE] focus:outline-none focus:ring-4 focus:ring-[#8B5CF6]/15"
                aria-label="Open admin account menu"
                aria-haspopup="menu"
                aria-expanded={isAccountMenuOpen}
                onClick={() => setIsAccountMenuOpen((current) => !current)}
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#111827] to-[#6D28D9] text-xs font-bold text-white">
                  {initials}
                </span>
                <ChevronDown
                  className={`hidden h-4 w-4 text-[#6B7280] transition-transform sm:block ${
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
                    className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[280px] max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-[24px] border border-[#E9D5FF] bg-white shadow-[0_24px_80px_rgba(17,24,39,0.16)]"
                  >
                    <div className="flex items-center gap-3 px-4 py-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-sm font-bold text-white shadow-sm">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#111827]">{displayName}</p>
                        <p className="truncate text-xs text-[#6B7280]">{email}</p>
                      </div>
                    </div>

                    <div className="h-px bg-[#F3E8FF]" />

                    <div className="p-2">
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-[#374151] transition hover:bg-[#F5F3FF] hover:text-[#6D28D9] focus:outline-none focus:ring-4 focus:ring-[#8B5CF6]/15"
                        onClick={() => navigateFromAccountMenu('/app')}
                      >
                        <Sparkles className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
                        Dhiti Workspace
                      </button>

                      {isAdmin ? (
                        <button
                          type="button"
                          role="menuitem"
                          className="mt-1 flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-[#374151] transition hover:bg-[#F5F3FF] hover:text-[#6D28D9] focus:outline-none focus:ring-4 focus:ring-[#8B5CF6]/15"
                          onClick={() => navigateFromAccountMenu('/admin')}
                        >
                          <LayoutDashboard className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
                          Admin Dashboard
                        </button>
                      ) : null}
                    </div>

                    <div className="h-px bg-[#F3E8FF]" />

                    <div className="p-2">
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-[#EF4444] transition hover:bg-[#FEF2F2] focus:outline-none focus:ring-4 focus:ring-[#EF4444]/15"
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

      <div className="border-b border-[#E5E7EB]/70 bg-white/72 px-3 py-2 lg:hidden">
        <nav className="mx-auto flex max-w-[1500px] gap-2 overflow-x-auto app-scrollbar" aria-label="Admin mobile navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-[#F4F0FF] text-[#6D28D9]' : 'text-[#4B5563] hover:bg-[#F9FAFB]'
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

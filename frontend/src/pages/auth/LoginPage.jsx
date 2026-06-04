import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { AuthPageShell } from '../../components/layout/AuthPageShell'
import { useAuth } from '../../contexts/AuthContext'

function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-9Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m5.5 7 6.1 4.6a1 1 0 0 0 1.2 0L19 7" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 10V8.5a4.5 4.5 0 0 1 9 0V10" />
      <rect x="5.5" y="10" width="13" height="10" rx="2.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 13.5v3" />
    </svg>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const fromPath = location.state?.from ?? '/app'
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const result = await login(form)
    setIsSubmitting(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    navigate(fromPath, { replace: true })
  }

  return (
    <AuthPageShell
      title="Welcome Back"
      subtitle="Continue your AI journey"
      headerRightContent={
        <div className="flex items-center whitespace-nowrap text-[#8B5CF6]">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[18px] font-medium text-[#8B5CF6] transition hover:text-[#7c3aed]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
            </svg>
            Home
          </Link>
          <span className="mx-3 h-6 w-px bg-[#ddd6ee]" />
          <Link to="/register" className="text-[18px] font-medium text-[#8B5CF6] transition hover:text-[#7c3aed]">
            Sign up
          </Link>
        </div>
      }
      brandSize={36}
      brandGap={12}
      rightIllustrationClassName="right-[3%] bottom-[6.5%] w-[clamp(308px,26.4vw,473px)] xl:right-[4%] xl:bottom-[5.5%]"
      cardClassName="!w-[460px] !min-w-[460px] !max-w-[460px] !rounded-[24px] !border-white/90 !bg-white/95 !px-[32px] !py-[28px] !shadow-[0_20px_40px_-28px_rgba(80,62,122,0.28)]"
      headerClassName="mb-4"
      contentClassName="!mt-4"
      titleGroupClassName="text-left mb-0"
      titleClassName="mb-1 whitespace-nowrap !text-[28px] sm:!text-[28px] lg:!text-[28px] !font-bold !leading-[1] !tracking-[-0.02em] !text-[#1c2054]"
      subtitleClassName="!mt-0 !mb-0 !text-[14px] sm:!text-[14px] lg:!text-[14px] !font-medium !leading-[1.3] !tracking-[-0.01em] !text-[#7b7898]"
    >
      <div className="space-y-0">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="relative block">
            <span className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-[#b5bdd0]">
              <EmailIcon />
            </span>
            <input
              required
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="h-[52px] w-full rounded-[14px] border border-[#e8e8ef] bg-white pl-14 pr-6 text-[14px] text-[#1e285a] outline-none transition placeholder:text-[#9aa0b7] focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/10"
              placeholder="Email address"
            />
          </label>

          <label className="relative block">
            <span className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-[#b5bdd0]">
              <LockIcon />
            </span>
            <input
              required
              minLength={8}
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={handleChange}
              className="h-[52px] w-full rounded-[14px] border border-[#e8e8ef] bg-white pl-14 pr-[5.5rem] text-[14px] text-[#1e285a] outline-none transition placeholder:text-[#9aa0b7] focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/10"
              placeholder="Password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-[#8B5CF6] transition hover:text-[#7c3aed]"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </label>

          {error ? (
            <p className="rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 inline-flex h-[56px] w-full items-center justify-center rounded-[14px] bg-gradient-to-r from-[#8B5CF6] via-[#B45BF3] to-[#FB7185] px-5 text-[14px] font-bold tracking-[-0.01em] text-white shadow-[0_18px_34px_-24px_rgba(139,92,246,0.72)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-center text-[14px] tracking-[-0.01em] text-[#6b728f]">
          New user?{' '}
          <Link to="/register" className="font-semibold text-[#8B5CF6] transition hover:text-[#7c3aed]">
            Register
          </Link>
        </p>
      </div>
    </AuthPageShell>
  )
}



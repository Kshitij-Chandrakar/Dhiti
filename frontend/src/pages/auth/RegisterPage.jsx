import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { AuthPageShell } from '../../components/layout/AuthPageShell'
import { useAuth } from '../../contexts/AuthContext'

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8.5" r="3.5" />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-9Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m5.5 7 6.1 4.6a1 1 0 0 0 1.2 0L19 7" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 10V8.5a4.5 4.5 0 0 1 9 0V10" />
      <rect x="5.5" y="10" width="13" height="10" rx="2.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 13.5v3" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
      <path fill="#4285F4" d="M21.35 11.1H12v2.97h5.35c-.23 1.24-.95 2.29-2.03 3v2.49h3.28c1.92-1.77 3.03-4.37 3.03-7.46 0-.72-.06-1.4-.28-2Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.44l-3.28-2.49c-.91.61-2.1.97-3.35.97-2.58 0-4.77-1.74-5.56-4.08H2.03v2.56A9.99 9.99 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.44 13.96c-.2-.6-.31-1.25-.31-1.96s.11-1.36.31-1.96V7.48H2.03A10 10 0 0 0 2 12c0 1.61.39 3.13 1.08 4.48l3.36-2.52Z" />
      <path fill="#EA4335" d="M12 5.99c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.67 9.67 0 0 0 12 2C8.18 2 4.86 4.18 3.03 7.48l3.41 2.56C7.23 7.73 9.42 5.99 12 5.99Z" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true" fill="currentColor">
      <path d="M12 .5A11.5 11.5 0 0 0 8.36 22.9c.58.1.8-.25.8-.56v-2.1c-3.25.71-3.94-1.57-3.94-1.57-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.08 1.79 1.2 1.79 1.2 1.03 1.79 2.7 1.27 3.36.97.1-.75.41-1.27.74-1.56-2.6-.3-5.34-1.3-5.34-5.79 0-1.28.46-2.33 1.2-3.15-.12-.3-.52-1.52.12-3.17 0 0 .98-.32 3.2 1.2a11.08 11.08 0 0 1 5.82 0c2.22-1.52 3.2-1.2 3.2-1.2.64 1.65.24 2.87.12 3.17.75.82 1.2 1.87 1.2 3.15 0 4.5-2.75 5.48-5.36 5.78.42.36.79 1.07.79 2.16v3.2c0 .31.22.67.81.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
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

    const result = await register(form)
    setIsSubmitting(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    navigate('/app', { replace: true })
  }

  return (
    <AuthPageShell
      title="Create account"
      subtitle="Start your premium Dhiti experience"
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
          <Link to="/login" className="text-[18px] font-medium text-[#8B5CF6] transition hover:text-[#7c3aed]">
            Sign in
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
      titleClassName="mb-1 whitespace-nowrap !text-[28px] sm:!text-[28px] lg:!text-[28px] !font-bold !leading-[1] !tracking-[-0.02em]"
      subtitleClassName="!mt-0 !mb-0 !text-[14px] sm:!text-[14px] lg:!text-[14px] !font-medium !leading-[1.3] !tracking-[-0.01em]"
    >
      <div className="space-y-0">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="relative block">
            <span className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-[#b5bdd0]">
              <UserIcon />
            </span>
            <input
              required
              minLength={3}
              name="username"
              value={form.username}
              onChange={handleChange}
              className="h-[52px] w-full rounded-[14px] border border-[#e8e8ef] bg-white pl-14 pr-6 text-[14px] text-[#1e285a] outline-none transition placeholder:text-[#8f9bb6] focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/10"
              placeholder="Enter your username"
            />
          </label>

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
              className="h-[52px] w-full rounded-[14px] border border-[#e8e8ef] bg-white pl-14 pr-6 text-[14px] text-[#1e285a] outline-none transition placeholder:text-[#8f9bb6] focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/10"
              placeholder="Enter your email"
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
              className="h-[52px] w-full rounded-[14px] border border-[#e8e8ef] bg-white pl-14 pr-[5.5rem] text-[14px] text-[#1e285a] outline-none transition placeholder:text-[#8f9bb6] focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/10"
              placeholder="Create password"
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

          <label className="flex items-start gap-3 rounded-[12px] py-1 text-[14px] leading-[1.4] text-[#9aa3bb]">
            <input
              type="checkbox"
              required
              className="mt-1 h-5 w-5 rounded-[4px] border-[#d6d8e8] text-[#8B5CF6] focus:ring-[#8B5CF6]/20"
            />
            <span>
              I agree to the{' '}
              <a href="#" className="font-medium text-[#8B5CF6] transition hover:text-[#7c3aed]">
                Terms
              </a>{' '}
              &amp;{' '}
              <a href="#" className="font-medium text-[#8B5CF6] transition hover:text-[#7c3aed]">
                Privacy Policy
              </a>
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 inline-flex h-[56px] w-full items-center justify-center rounded-[14px] bg-gradient-to-r from-[#8B5CF6] via-[#B45BF3] to-[#FB7185] px-5 text-[14px] font-bold tracking-[-0.01em] text-white shadow-[0_18px_34px_-24px_rgba(139,92,246,0.72)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Creating...' : 'Signup'}
          </button>

          <div className="relative my-4 flex items-center">
            <div className="h-px flex-1 bg-[#ece5f5]" />
            <span className="px-3 text-[13px] text-[#c4c7d8]">or continue with</span>
            <div className="h-px flex-1 bg-[#ece5f5]" />
          </div>

                    <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#ece5f5] bg-white px-4 text-[15px] font-medium text-[#3f4b67] shadow-[0_10px_20px_-16px_rgba(80,62,122,0.22)] transition hover:bg-[#fcfaff]"
            >
              <GoogleIcon />
              Google
            </button>
            <button
              type="button"
              className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#ece5f5] bg-white px-4 text-[15px] font-medium text-[#3f4b67] shadow-[0_10px_20px_-16px_rgba(80,62,122,0.22)] transition hover:bg-[#fcfaff]"
            >
              <GitHubIcon />
              GitHub
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-[14px] tracking-[-0.01em] text-[#6b728f]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#8B5CF6] transition hover:text-[#7c3aed]">
            Login
          </Link>
        </p>
      </div>
    </AuthPageShell>
  )
}


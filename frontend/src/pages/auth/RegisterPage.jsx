import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import registerSceneAsset from '../../assets/auth/reister/register-scene-full.png'
import { AuthHomeButton } from '../../components/auth/AuthHomeButton'
import { AuthWordmark } from '../../components/auth/AuthWordmark'
import { useAuth } from '../../contexts/AuthContext'

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8.5" r="3.5" />
    </svg>
  )
}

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

function RegisterIllustration() {
  return (
    <div className="relative mt-4 hidden w-full max-w-[35rem] lg:block" aria-hidden="true">
      <div className="pointer-events-none absolute -left-10 top-8 h-56 w-56 rounded-full bg-[rgba(53,93,200,0.052)] blur-3xl" />
      <img
        src={registerSceneAsset}
        alt=""
        className="relative z-10 max-h-[22rem] w-full object-contain object-left drop-shadow-[0_26px_48px_rgba(22,32,45,0.11)] xl:max-h-[24rem]"
      />
    </div>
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
    <main className="landing-surface min-h-[100dvh] overflow-x-hidden">
      <div className="landing-paper-noise" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-[radial-gradient(circle_at_top,rgba(53,93,200,0.055),transparent_58%)]" />
      <div className="absolute right-5 top-5 z-20 hidden lg:block">
        <AuthHomeButton />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[100dvh] w-full max-w-[88rem] items-center gap-9 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(25rem,0.8fr)] lg:px-12 lg:py-7 xl:py-8">
        <section className="hidden lg:block">
          <AuthWordmark />
          <div className="mt-5 max-w-[34rem]">
            <h1 className="landing-display text-[clamp(2.8rem,4.7vw,4.25rem)] leading-[0.98] text-[#16202d]">
              Create your Dhiti account.
            </h1>
            <p className="mt-4 max-w-[32rem] text-[1rem] leading-7 text-[#5d6b79]">
              Bring your documents, questions, and context. Dhiti helps you find grounded answers.
            </p>
          </div>
          <RegisterIllustration />
        </section>

        <section className="mx-auto w-full max-w-[28.5rem]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <AuthWordmark />
            <AuthHomeButton />
          </div>

          <div className="rounded-[1.55rem] border border-[rgba(22,32,45,0.09)] bg-[rgba(255,255,255,0.9)] px-6 py-6 shadow-[0_24px_58px_-42px_rgba(22,32,45,0.28)] sm:px-7 sm:py-7 lg:px-6 lg:py-6 xl:px-7 xl:py-7">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6d7b89]">Dhiti workspace</p>
              <h2 className="mt-2 text-[1.95rem] font-semibold leading-tight text-[#16202d]">Create account</h2>
              <p className="mt-1.5 text-sm leading-6 text-[#667281]">
                Build your personal document intelligence workspace.
              </p>
            </div>

            <form className="mt-5 space-y-3.5 lg:mt-4 lg:space-y-3 xl:mt-5 xl:space-y-3.5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-sm font-semibold text-[#263241]">Username</span>
                <span className="relative mt-1.5 block">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7b8795]">
                    <UserIcon />
                  </span>
                  <input
                    required
                    minLength={3}
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    className="h-11 w-full rounded-[13px] border border-[#d9e0e8] bg-white pl-12 pr-4 text-sm text-[#16202d] outline-none transition placeholder:text-[#99a3af] focus:border-[#355dc8] focus:ring-4 focus:ring-[rgba(53,93,200,0.12)] lg:h-10 xl:h-11"
                    placeholder="Username"
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-[#263241]">Email</span>
                <span className="relative mt-1.5 block">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7b8795]">
                    <EmailIcon />
                  </span>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="h-11 w-full rounded-[13px] border border-[#d9e0e8] bg-white pl-12 pr-4 text-sm text-[#16202d] outline-none transition placeholder:text-[#99a3af] focus:border-[#355dc8] focus:ring-4 focus:ring-[rgba(53,93,200,0.12)] lg:h-10 xl:h-11"
                    placeholder="Email address"
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-[#263241]">Password</span>
                <span className="relative mt-1.5 block">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7b8795]">
                    <LockIcon />
                  </span>
                  <input
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className="h-11 w-full rounded-[13px] border border-[#d9e0e8] bg-white pl-12 pr-[5rem] text-sm text-[#16202d] outline-none transition placeholder:text-[#99a3af] focus:border-[#355dc8] focus:ring-4 focus:ring-[rgba(53,93,200,0.12)] lg:h-10 xl:h-11"
                    placeholder="Create password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#355dc8] transition hover:text-[#294eaf]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
              </label>

              {error ? (
                <p className="rounded-[14px] border border-[#f0c6c6] bg-[#fff8f8] px-4 py-3 text-sm leading-6 text-[#9f3939]">{error}</p>
              ) : null}

              <label className="flex items-start gap-3 rounded-[14px] py-0.5 text-sm leading-5 text-[#667281]">
                <input
                  type="checkbox"
                  required
                  className="mt-1 h-4 w-4 rounded border-[#cfd8e3] text-[#355dc8] focus:ring-[rgba(53,93,200,0.18)]"
                />
                <span>
                  I agree to the{' '}
                  <a href="#" className="font-semibold text-[#355dc8] transition hover:text-[#294eaf]">
                    Terms
                  </a>{' '}
                  &amp;{' '}
                  <a href="#" className="font-semibold text-[#355dc8] transition hover:text-[#294eaf]">
                    Privacy Policy
                  </a>
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#355dc8] px-5 text-sm font-semibold text-white shadow-[0_18px_36px_-26px_rgba(53,93,200,0.86)] transition hover:-translate-y-0.5 hover:bg-[#2f54b8] disabled:cursor-not-allowed disabled:opacity-70 lg:h-10 xl:h-11"
              >
                {isSubmitting ? 'Creating...' : 'Create account'}
              </button>

              <div className="relative my-3 flex items-center lg:my-2.5 xl:my-3">
                <div className="h-px flex-1 bg-[#e5eaf0]" />
                <span className="px-3 text-xs text-[#8a95a4]">or continue with</span>
                <div className="h-px flex-1 bg-[#e5eaf0]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[13px] border border-[#dfe6ee] bg-white px-4 text-sm font-semibold text-[#263241] shadow-[0_12px_22px_-18px_rgba(22,32,45,0.26)] transition hover:border-[rgba(53,93,200,0.22)] hover:bg-[#fbfcff]"
                >
                  <GoogleIcon />
                  Google
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[13px] border border-[#dfe6ee] bg-white px-4 text-sm font-semibold text-[#263241] shadow-[0_12px_22px_-18px_rgba(22,32,45,0.26)] transition hover:border-[rgba(53,93,200,0.22)] hover:bg-[#fbfcff]"
                >
                  <GitHubIcon />
                  GitHub
                </button>
              </div>
            </form>

            <p className="mt-4 text-center text-sm text-[#667281] lg:mt-3 xl:mt-4">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#355dc8] transition hover:text-[#294eaf]">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

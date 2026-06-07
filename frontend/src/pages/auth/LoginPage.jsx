import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import answerCardAsset from '../../assets/auth/login-answer-card.png'
import connectorLineAsset from '../../assets/auth/login-connector-line.png'
import documentCardAsset from '../../assets/auth/login-document-card.png'
import { AuthHomeButton } from '../../components/auth/AuthHomeButton'
import { AuthWordmark } from '../../components/auth/AuthWordmark'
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

function LoginIllustration() {
  return (
    <div className="relative mt-2 hidden min-h-[18rem] w-full max-w-[31rem] lg:block" aria-hidden="true">
      <div className="absolute left-0 top-0 w-[13rem]">
        <img
          src={documentCardAsset}
          alt=""
          className="w-full drop-shadow-[0_22px_30px_rgba(22,32,45,0.12)]"
        />
      </div>
      <img
        src={connectorLineAsset}
        alt=""
        className="absolute left-[9.2rem] top-[7.3rem] w-[15rem] opacity-85"
      />
      <div className="absolute right-0 top-[8.2rem] w-[15rem]">
        <img
          src={answerCardAsset}
          alt=""
          className="w-full drop-shadow-[0_20px_28px_rgba(22,32,45,0.11)]"
        />
      </div>
      <div className="absolute bottom-0 left-3 rounded-full border border-[rgba(53,93,200,0.16)] bg-white/72 px-4 py-2 text-[12px] font-semibold text-[#355dc8] shadow-[0_14px_28px_-24px_rgba(22,32,45,0.36)]">
        Document to evidence to answer
      </div>
    </div>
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
    <main className="landing-surface min-h-[100dvh] overflow-hidden">
      <div className="landing-paper-noise" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-[radial-gradient(circle_at_top,rgba(53,93,200,0.055),transparent_58%)]" />
      <div className="absolute right-5 top-5 z-20 hidden lg:block">
        <AuthHomeButton />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[100dvh] w-full max-w-[86rem] items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(24rem,0.75fr)] lg:px-10">
        <section className="hidden lg:block">
          <AuthWordmark />
          <div className="mt-8 max-w-[34rem]">
            <h1 className="landing-display text-[clamp(2.8rem,5vw,4.35rem)] leading-[0.98] text-[#16202d]">
              Welcome back to Dhiti.
            </h1>
            <p className="mt-4 max-w-[30rem] text-[1.02rem] leading-8 text-[#5d6b79]">
              Continue working with grounded answers, documents, and evidence.
            </p>
          </div>
          <LoginIllustration />
        </section>

        <section className="mx-auto w-full max-w-[29rem]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <AuthWordmark />
            <AuthHomeButton />
          </div>

          <div className="rounded-[1.6rem] border border-[rgba(22,32,45,0.09)] bg-[rgba(255,255,255,0.9)] px-6 py-7 shadow-[0_24px_58px_-42px_rgba(22,32,45,0.28)] sm:px-8 sm:py-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6d7b89]">Dhiti workspace</p>
              <h2 className="mt-3 text-[2rem] font-semibold leading-tight text-[#16202d]">Sign in</h2>
              <p className="mt-2 text-sm leading-6 text-[#667281]">
                Access your document intelligence workspace.
              </p>
            </div>

            <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-sm font-semibold text-[#263241]">Email</span>
                <span className="relative mt-2 block">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7b8795]">
                    <EmailIcon />
                  </span>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="h-12 w-full rounded-[14px] border border-[#d9e0e8] bg-white pl-12 pr-4 text-sm text-[#16202d] outline-none transition placeholder:text-[#99a3af] focus:border-[#355dc8] focus:ring-4 focus:ring-[rgba(53,93,200,0.12)]"
                    placeholder="Email address"
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-[#263241]">Password</span>
                <span className="relative mt-2 block">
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
                    className="h-12 w-full rounded-[14px] border border-[#d9e0e8] bg-white pl-12 pr-[5rem] text-sm text-[#16202d] outline-none transition placeholder:text-[#99a3af] focus:border-[#355dc8] focus:ring-4 focus:ring-[rgba(53,93,200,0.12)]"
                    placeholder="Password"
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#355dc8] px-5 text-sm font-semibold text-white shadow-[0_18px_36px_-26px_rgba(53,93,200,0.86)] transition hover:-translate-y-0.5 hover:bg-[#2f54b8] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#667281]">
              New to Dhiti?{' '}
              <Link to="/register" className="font-semibold text-[#355dc8] transition hover:text-[#294eaf]">
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}



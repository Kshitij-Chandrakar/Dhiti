import { useState } from 'react'
import { Link } from 'react-router-dom'

import { AuthPageShell } from '../../components/layout/AuthPageShell'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <AuthPageShell
      title="Reset Password"
      subtitle="Secure your Dhiti account in one step"
      ctaLabel="Back to login"
      ctaHref="/login"
    >
      <div className="space-y-5">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="relative block">
            <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[#88a2c7]">✉</span>
            <input
              required
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-[64px] w-full rounded-[24px] border border-[#dfcef8] bg-white/86 pl-14 pr-5 text-lg text-[#1e285a] outline-none transition focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/15"
              placeholder="Enter your email"
            />
          </label>

          <button
            type="submit"
            className="mt-1 inline-flex h-[64px] w-full items-center justify-center rounded-[24px] bg-gradient-to-r from-[#8B5CF6] via-[#B45BF3] to-[#FB7185] px-5 text-2xl font-semibold tracking-[-0.02em] text-white shadow-[0_20px_40px_-24px_rgba(139,92,246,0.72)] transition hover:brightness-105 sm:text-[30px]"
          >
            Send reset link
          </button>
        </form>

        {submitted ? (
          <p className="rounded-[18px] border border-[#d7c0fb] bg-white/70 px-4 py-3 text-center text-lg text-[#3f4f86]">
            If this email exists, a reset link has been sent.
          </p>
        ) : null}

        <p className="pt-2 text-center text-2xl tracking-[-0.02em] text-[#1f2759]">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-[#8B5CF6] transition hover:text-[#7c3aed]">
            Login
          </Link>
        </p>
      </div>
    </AuthPageShell>
  )
}

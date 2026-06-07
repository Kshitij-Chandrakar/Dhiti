import { Link } from 'react-router-dom'

export function AuthHomeButton({ className = '' }) {
  return (
    <Link
      to="/"
      className={`rounded-full border border-[rgba(22,32,45,0.1)] bg-white/72 px-4 py-2 text-sm font-semibold text-[#233040] transition hover:border-[rgba(53,93,200,0.2)] hover:text-[#355dc8] ${className}`}
    >
      Home
    </Link>
  )
}

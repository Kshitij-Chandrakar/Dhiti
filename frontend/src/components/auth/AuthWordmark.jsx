import { Link } from 'react-router-dom'

export function AuthWordmark() {
  return (
    <Link to="/" className="inline-flex items-center gap-4 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#355dc8]">
      <span className="landing-display text-[2.35rem] leading-none text-[#16202d] sm:text-[2.65rem]">Dhiti</span>
      <span className="h-px w-12 bg-[#355dc8]" aria-hidden="true" />
    </Link>
  )
}

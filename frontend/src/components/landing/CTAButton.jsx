import { Link } from 'react-router-dom'

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  )
}

export function CTAButton({ to, children, variant = 'primary', className = '' }) {
  const baseClassName =
    'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent'

  const variantClassName =
    variant === 'primary'
      ? 'bg-[#355dc8] text-white shadow-[0_16px_36px_-24px_rgba(53,93,200,0.76)] hover:-translate-y-0.5 hover:bg-[#2f54b8] hover:shadow-[0_20px_40px_-24px_rgba(53,93,200,0.84)] focus-visible:ring-[#355dc8]'
      : 'border border-[rgba(22,32,45,0.12)] bg-white/70 text-[#16202d] shadow-[0_14px_30px_-26px_rgba(22,32,45,0.42)] hover:-translate-y-0.5 hover:border-[rgba(53,93,200,0.26)] hover:bg-white hover:text-[#294eaf] focus-visible:ring-[#355dc8]'

  const content = (
    <>
      <span>{children}</span>
      <span className="transition duration-300 ease-out group-hover:translate-x-0.5">
        <ArrowIcon />
      </span>
    </>
  )

  if (to.startsWith('#')) {
    return (
      <a href={to} className={`${baseClassName} ${variantClassName} ${className}`}>
        {content}
      </a>
    )
  }

  return (
    <Link to={to} className={`${baseClassName} ${variantClassName} ${className}`}>
      {content}
    </Link>
  )
}

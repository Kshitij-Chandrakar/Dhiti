import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'

import cloudAsset from '../../assets/auth/cloud.png'
import leftSecurityCluster from '../../assets/auth/left-security-cluster.png'
import rightAssistantCluster from '../../assets/auth/right-assistant-cluster.png'
import { BrandMark } from '../branding/BrandMark'

const particles = Array.from({ length: 20 }).map((_, index) => ({
  id: index + 1,
  left: `${4 + ((index * 7.7) % 92)}%`,
  top: `${8 + ((index * 11.3) % 82)}%`,
  delay: (index % 7) * 0.35,
  duration: 5 + (index % 5),
}))

function Cloud({ className, delay = 0 }) {
  return (
    <motion.img
      src={cloudAsset}
      alt=""
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay }}
      className={`pointer-events-none absolute origin-center object-contain scale-[0.8] ${className}`}
    />
  )
}

function FloatingCard({ className, delay = 0, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.75, delay }}
      className={`auth-float-card origin-center scale-[0.8] ${className}`}
    >
      {children}
    </motion.div>
  )
}

function LeftSecurityIllustration({ hoverX }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -40, scale: 0.95, filter: 'blur(8px)' }}
      animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 1.2, delay: 0.75, ease: 'easeOut' }}
      className="pointer-events-none absolute left-[-104px] top-[16%] z-[3] hidden origin-center scale-[0.8] w-[clamp(340px,33vw,560px)] lg:block xl:left-[-60px]"
    >
      <motion.div style={{ x: hoverX }} animate={{ y: [0, -12, 0] }} transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}>
        <motion.img
          src={leftSecurityCluster}
          alt=""
          className="w-full drop-shadow-[0_35px_26px_rgba(124,76,192,0.18)]"
        />
      </motion.div>
    </motion.div>
  )
}

function RightAssistantIllustration({ className = '', hoverX }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40, scale: 0.95, filter: 'blur(8px)' }}
      animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 1.2, delay: 0.75, ease: 'easeOut' }}
      className={`pointer-events-none absolute right-[2.5%] bottom-[7%] z-[3] hidden origin-center scale-[0.8] w-[clamp(280px,24vw,430px)] lg:block xl:right-[3.5%] xl:bottom-[6%] ${className}`}
    >
      <motion.div style={{ x: hoverX }} animate={{ y: [0, -12, 0] }} transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}>
        <motion.img
          src={rightAssistantCluster}
          alt=""
          className="w-full drop-shadow-[0_35px_26px_rgba(124,76,192,0.18)]"
        />
      </motion.div>
    </motion.div>
  )
}

export function AuthPageShell({
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  leftCtaLabel,
  leftCtaHref,
  headerRightContent,
  headerButtonClassName = '',
  leftHeaderButtonClassName = '',
  rightHeaderButtonClassName = '',
  brandSize = 36,
  brandGap = 12,
  rightIllustrationClassName = '',
  children,
  cardClassName = '',
  headerClassName = 'mb-7',
  titleGroupClassName = '',
  contentClassName = '',
  titleClassName = '',
  subtitleClassName = '',
}) {
  const cursorX = useMotionValue(0)
  const smoothCursorX = useSpring(cursorX, { stiffness: 60, damping: 20, mass: 0.8 })
  const leftHoverX = useTransform(smoothCursorX, (value) => value * -10)
  const rightHoverX = useTransform(smoothCursorX, (value) => value * 10)

  useEffect(() => {
    const handlePointerMove = (event) => {
      const normalizedX = ((event.clientX / window.innerWidth) - 0.5) * 2
      cursorX.set(Math.max(-1, Math.min(1, normalizedX)))
    }

    const handlePointerLeave = () => {
      cursorX.set(0)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('blur', handlePointerLeave)
    window.addEventListener('mouseleave', handlePointerLeave)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('blur', handlePointerLeave)
      window.removeEventListener('mouseleave', handlePointerLeave)
    }
  }, [cursorX])

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(140deg,#f8f3ff_0%,#fff8fd_45%,#f6ecff_100%)] font-sans">
      <div className="auth-grain absolute inset-0 opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_20%,rgba(139,92,246,0.16),transparent_42%),radial-gradient(circle_at_82%_18%,rgba(236,72,153,0.14),transparent_40%),radial-gradient(circle_at_45%_88%,rgba(251,113,133,0.12),transparent_45%)]" />

      <Cloud className="-left-16 top-0 z-[2] w-72 opacity-80 sm:w-80" delay={0.1} />
      <Cloud className="-right-20 top-1 z-[2] w-[380px] opacity-85 sm:w-[470px]" delay={0.2} />
      <Cloud className="-bottom-4 -left-20 z-[4] w-[360px] opacity-90 sm:w-[450px]" delay={0.3} />
      <Cloud className="-bottom-10 -right-14 z-[2] w-[340px] opacity-90 sm:w-[430px]" delay={0.42} />

      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="pointer-events-none absolute h-[0.3rem] w-[0.3rem] rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] opacity-50"
          style={{ left: particle.left, top: particle.top }}
          animate={{ y: [0, -8, 0], opacity: [0.28, 0.68, 0.28] }}
          transition={{ duration: particle.duration, repeat: Number.POSITIVE_INFINITY, delay: particle.delay }}
        />
      ))}

      <FloatingCard className="left-[15%] top-[76px] hidden h-14 w-14 items-center justify-center rounded-[22px] lg:flex" delay={0.15}>
        <span className="text-2xl text-[#8B5CF6]">✓</span>
      </FloatingCard>

      <FloatingCard className="right-[15%] bottom-[118px] hidden w-[124px] rounded-[22px] p-3 lg:block" delay={0.34}>
        <div className="h-2 w-16 rounded-full bg-[#ccafff]" />
        <div className="mt-3 h-2 w-20 rounded-full bg-[#e8d9ff]" />
      </FloatingCard>

      <LeftSecurityIllustration hoverX={leftHoverX} />
      <RightAssistantIllustration className={rightIllustrationClassName} hoverX={rightHoverX} />

      <div className="relative z-10 mx-auto flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9 }}
          className={`auth-glass-card w-full max-w-[590px] rounded-[24px] border border-white/85 px-6 py-7 shadow-[0_40px_90px_-50px_rgba(120,74,206,0.68)] backdrop-blur-xl sm:px-10 sm:py-9 lg:w-[52vw] xl:w-[38vw] ${cardClassName}`}
        >
          <div className={`flex items-center justify-between gap-3 ${headerClassName}`}>
            <Link to="/" className="flex shrink-0 items-center rounded-full px-2 py-1 transition hover:bg-white/60">
              <BrandMark size={brandSize} gap={brandGap} />
            </Link>
            {headerRightContent ? (
              <div className="flex shrink-0 flex-nowrap items-center whitespace-nowrap">{headerRightContent}</div>
            ) : (
              <div className="flex shrink-0 flex-nowrap items-center gap-3 whitespace-nowrap">
                {leftCtaLabel && leftCtaHref ? (
                  <Link
                    to={leftCtaHref}
                    className={`inline-flex items-center gap-1.5 rounded-full border border-[#e2ccff] bg-white/60 px-4 py-2 text-sm font-semibold text-[#6a4c9d] transition hover:bg-white ${headerButtonClassName} ${leftHeaderButtonClassName}`}
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14 6-6 6 6 6" />
                    </svg>
                    {leftCtaLabel}
                  </Link>
                ) : null}
                <Link
                  to={ctaHref}
                  className={`rounded-full border border-[#e2ccff] bg-white/60 px-4 py-2 text-sm font-semibold text-[#6a4c9d] transition hover:bg-white ${headerButtonClassName} ${rightHeaderButtonClassName}`}
                >
                  {ctaLabel}
                </Link>
              </div>
            )}
          </div>

          <div className={`text-center ${titleGroupClassName}`}>
            <h1
              className={`font-display text-[46px] font-semibold leading-[0.98] tracking-tight text-[#1a1b54] sm:text-[56px] ${titleClassName}`}
            >
              {title}
            </h1>
            <p
              className={`mx-auto mt-3 max-w-[400px] text-lg text-[#5f5787] sm:text-[30px] sm:leading-[1.14] sm:tracking-[-0.02em] ${subtitleClassName}`}
            >
              {subtitle}
            </p>
          </div>

          <div className={`mt-8 ${contentClassName}`}>{children}</div>
        </motion.div>
      </div>
    </div>
  )
}

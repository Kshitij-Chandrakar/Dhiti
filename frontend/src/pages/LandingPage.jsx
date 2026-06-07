import { Link } from 'react-router-dom'

import { CTAButton } from '../components/landing/CTAButton'
import { FigmaHero } from '../components/landing/FigmaHero'
import { SectionReveal } from '../components/landing/SectionReveal'

const navigationItems = [
  { label: 'Why Dhiti', href: '#why-dhiti' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Trust', href: '#trust-layer' },
]

const proofBlocks = [
  {
    eyebrow: 'Grounded answers',
    title: 'Read from the source before responding.',
    description:
      'Dhiti is built for document questions that need evidence, not confident guesses. The answer flow starts with retrieval, then selects the supporting passages before it writes back.',
    points: ['Document Mode for grounded responses', 'Evidence attached to the answer', 'A calm UI that keeps the source visible'],
    span: 'lg:col-span-7',
  },
  {
    eyebrow: 'Working memory',
    title: 'Keep useful context without starting over.',
    description:
      'Important details can remain available across sessions, so follow-up work feels continuous instead of repetitive.',
    points: ['Persistent memory for known facts', 'Follow-up questions stay connected'],
    span: 'lg:col-span-5',
  },
  {
    eyebrow: 'Conversation continuity',
    title: 'Return to earlier threads when the work resumes.',
    description:
      'Dhiti keeps conversation history readable and recoverable, which matters when a document review stretches across classes, projects, or teams.',
    points: ['Saved threads', 'Clear source trail', 'Built for long documents'],
    span: 'lg:col-span-4',
  },
  {
    eyebrow: 'Document-first fit',
    title: 'Useful for notes, reports, papers, assignments, and policy docs.',
    description:
      'Students, researchers, teachers, and professionals all need the same thing here: a reliable answer path that starts from the source material.',
    points: ['PDF, DOCX, and TXT support', 'Reading-first layout', 'Premium light mode'],
    span: 'lg:col-span-8',
  },
]

const flowSections = [
  {
    label: '01',
    title: 'Upload the material once.',
    description: 'Bring in a source document, then work from it naturally instead of searching across tabs and folders.',
  },
  {
    label: '02',
    title: 'Select the passages that matter.',
    description: 'Dhiti pulls back the relevant lines, so the reasoning stays legible before the answer is written.',
  },
  {
    label: '03',
    title: 'Answer with visible evidence.',
    description: 'The final response stays connected to the supporting material, which makes it easier to trust and easier to reuse.',
  },
]

const audienceBlocks = [
  {
    title: 'Students',
    description: 'Turn readings, lecture notes, and assignments into answers you can actually study from.',
  },
  {
    title: 'Researchers',
    description: 'Move from long papers and reports to precise, evidence-backed follow-up questions.',
  },
  {
    title: 'Professionals',
    description: 'Work through agreements, SOPs, project docs, and internal knowledge without losing the source trail.',
  },
]

function LandingWordmark() {
  return (
    <Link to="/" className="inline-flex items-center gap-3 rounded-full px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#355dc8]">
      <span className="landing-display text-[1.8rem] leading-none tracking-[-0.04em] text-[#16202d] sm:text-[1.9rem]">Dhiti</span>
      <span className="h-px w-6 bg-[rgba(53,93,200,0.7)] sm:w-10" aria-hidden="true" />
    </Link>
  )
}

function MiniRule() {
  return <div className="landing-rule w-16" aria-hidden="true" />
}

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(22,32,45,0.06)] bg-[rgba(246,245,241,0.84)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
        <div className="shrink-0">
          <LandingWordmark />
        </div>
        <nav className="hidden items-center gap-7 text-[15px] text-[#596777] lg:flex">
          {navigationItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1.5 transition duration-300 ease-out hover:text-[#16202d] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#355dc8] after:transition after:duration-300 after:ease-out hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/login"
            className="hidden rounded-full border border-[rgba(22,32,45,0.1)] bg-white/72 px-4 py-2 text-sm font-medium text-[#233040] transition duration-300 ease-out hover:-translate-y-0.5 hover:border-[rgba(53,93,200,0.18)] hover:text-[#355dc8] sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#355dc8] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_16px_34px_-24px_rgba(53,93,200,0.82)] transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#2f54b8] sm:min-h-11 sm:px-5 sm:text-sm"
          >
            <span className="sm:hidden">Create</span>
            <span className="hidden sm:inline">Create account</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

function HeroSection() {
  return <FigmaHero />
}

function ProofSection() {
  return (
    <section id="why-dhiti" className="px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-[90rem]">
        <SectionReveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6d7b89]">Why Dhiti</p>
            <h2
              className="landing-display mt-3 max-w-[11ch] text-[clamp(2.4rem,4.8vw,4.3rem)] leading-[0.96] tracking-[-0.04em] text-[#16202d]"
              style={{ textWrap: 'balance' }}
            >
              Built for real document work.
            </h2>
          </div>
          <p className="max-w-[35ch] text-base leading-7 text-[#5d6b79]">
            The page should feel calm and precise because the product itself is about reading, selecting, and answering
            with care.
          </p>
        </SectionReveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          {proofBlocks.map((block, index) => (
            <SectionReveal key={block.title} delay={0.04 * index} className={`${block.span}`}>
              <article className="landing-card h-full rounded-[30px] px-6 py-6 transition duration-300 ease-out hover:-translate-y-1 hover:border-[rgba(53,93,200,0.18)] hover:shadow-[0_22px_44px_-32px_rgba(22,32,45,0.32)] lg:px-7 lg:py-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#6d7b89]">{block.eyebrow}</p>
                <h3 className="landing-display mt-4 max-w-[16ch] text-[2rem] leading-[0.98] tracking-[-0.035em] text-[#16202d]">
                  {block.title}
                </h3>
                <p className="mt-4 max-w-[42ch] text-sm leading-7 text-[#5e6c7a]">{block.description}</p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {block.points.map((point) => (
                    <span
                      key={point}
                      className="rounded-full border border-[rgba(22,32,45,0.08)] bg-[rgba(255,255,255,0.74)] px-3 py-2 text-[11px] font-medium text-[#41505f] transition duration-300 ease-out hover:border-[rgba(53,93,200,0.18)] hover:text-[#355dc8]"
                    >
                      {point}
                    </span>
                  ))}
                </div>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function FlowSection() {
  return (
    <section id="how-it-works" className="px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mx-auto grid max-w-[90rem] gap-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)]">
        <SectionReveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6d7b89]">How it works</p>
          <h2
            className="landing-display mt-3 max-w-[10ch] text-[clamp(2.2rem,4.6vw,4rem)] leading-[0.98] tracking-[-0.04em] text-[#16202d]"
            style={{ textWrap: 'balance' }}
          >
            Retrieve. Select. Answer.
          </h2>
          <p className="mt-5 max-w-[34ch] text-base leading-8 text-[#5c6b79]">
            The product story should not depend on a fake dashboard. The flow itself is the visual system.
          </p>
          <div className="mt-8 space-y-6">
            <MiniRule />
            <p className="max-w-[32ch] text-sm leading-7 text-[#6a7784]">
              Dhiti is strongest when the material is already in front of you and the next step is understanding it
              faster, with evidence close enough to verify.
            </p>
          </div>
        </SectionReveal>

        <div className="space-y-4">
          {flowSections.map((section, index) => (
            <SectionReveal key={section.label} delay={0.06 * index}>
              <article className="landing-card rounded-[30px] px-6 py-6 transition duration-300 ease-out hover:-translate-y-1 hover:border-[rgba(53,93,200,0.18)] hover:shadow-[0_22px_44px_-32px_rgba(22,32,45,0.32)] sm:px-7 sm:py-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#6d7b89]">{section.label}</span>
                  <div className="max-w-[34rem]">
                    <h3 className="landing-display text-[1.9rem] leading-[1.02] tracking-[-0.03em] text-[#16202d]">{section.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#5f6d7b]">{section.description}</p>
                  </div>
                </div>
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function AudienceSection() {
  return (
    <section className="px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-[90rem]">
        <SectionReveal className="rounded-[34px] border border-[rgba(22,32,45,0.08)] bg-[rgba(255,255,255,0.56)] px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)] lg:items-start">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6d7b89]">Who it serves</p>
              <h2
                className="landing-display mt-3 max-w-[11ch] text-[clamp(2.2rem,4vw,3.8rem)] leading-[0.98] tracking-[-0.04em] text-[#16202d]"
                style={{ textWrap: 'balance' }}
              >
                Built for people who read to decide.
              </h2>
              <p className="mt-5 max-w-[33ch] text-base leading-8 text-[#5d6b79]">
                Different roles, same need: a reliable answer path that starts with the source material and stays useful
                across follow-up work.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {audienceBlocks.map((block, index) => (
                <SectionReveal key={block.title} delay={0.05 + index * 0.05}>
                  <article className="landing-card h-full rounded-[28px] px-5 py-5 transition duration-300 ease-out hover:-translate-y-1 hover:border-[rgba(53,93,200,0.18)] hover:shadow-[0_20px_40px_-30px_rgba(22,32,45,0.3)]">
                    <p className="landing-display text-[1.6rem] leading-none tracking-[-0.03em] text-[#16202d]">{block.title}</p>
                    <p className="mt-3 text-sm leading-7 text-[#5f6d7b]">{block.description}</p>
                  </article>
                </SectionReveal>
              ))}
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

function TrustSection() {
  return (
    <section id="trust-layer" className="px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mx-auto grid max-w-[90rem] gap-4 lg:grid-cols-12">
        <SectionReveal className="lg:col-span-7">
          <article className="landing-card rounded-[34px] px-6 py-7 sm:px-8 sm:py-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6d7b89]">Trust layer</p>
            <h2
              className="landing-display mt-4 max-w-[11ch] text-[clamp(2.1rem,4vw,3.8rem)] leading-[0.98] tracking-[-0.04em] text-[#16202d]"
              style={{ textWrap: 'balance' }}
            >
              Clarity first, evidence close behind.
            </h2>
            <p className="mt-5 max-w-[42ch] text-base leading-8 text-[#5d6b79]">
              Dhiti should feel like a premium reading room for documents. Calm enough to think in, sharp enough to trust,
              and structured enough to keep evidence visible without turning the interface into a dashboard.
            </p>
          </article>
        </SectionReveal>

        <SectionReveal delay={0.06} className="lg:col-span-5">
          <article className="landing-card h-full rounded-[34px] px-6 py-7 sm:px-8 sm:py-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6d7b89]">What Dhiti is not</p>
            <div className="mt-4 space-y-3 text-sm leading-7 text-[#5d6b79]">
              {[
                'Not a generic chatbot with vague answers.',
                'Not a fake SaaS dashboard with invented metrics.',
                'Not a flashy AI startup surface full of neon gradients and spectacle.',
              ].map((item) => (
                <div key={item} className="rounded-[22px] border border-[rgba(22,32,45,0.08)] bg-[rgba(255,255,255,0.7)] px-4 py-3">
                  {item}
                </div>
              ))}
            </div>
          </article>
        </SectionReveal>
      </div>
    </section>
  )
}

function ClosingSection() {
  return (
    <section className="px-5 pb-20 pt-8 sm:px-8 lg:px-10 lg:pb-24">
      <div className="mx-auto max-w-[90rem]">
        <SectionReveal className="landing-card overflow-hidden rounded-[36px] px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#6d7b89]">Ready to begin</p>
              <h2
                className="landing-display mt-3 max-w-[11ch] text-[clamp(2.3rem,4.8vw,4.4rem)] leading-[0.96] tracking-[-0.04em] text-[#16202d]"
                style={{ textWrap: 'balance' }}
              >
                Start with one document and one clear question.
              </h2>
              <p className="mt-5 max-w-[34ch] text-base leading-8 text-[#5d6b79]">
                Upload the material, ask normally, and keep the answer path close enough to trust.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <CTAButton to="/register">Create account</CTAButton>
              <CTAButton to="/login" variant="secondary">
                Sign in
              </CTAButton>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-[rgba(22,32,45,0.06)] px-5 py-6 sm:px-8 lg:px-10">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-3 text-sm text-[#667281] sm:flex-row sm:items-center sm:justify-between">
        <p>Copyright 2026 Dhiti. All rights reserved.</p>
        <div className="flex flex-wrap gap-6">
          <a href="#why-dhiti" className="transition hover:text-[#355dc8]">
            Why Dhiti
          </a>
          <a href="#how-it-works" className="transition hover:text-[#355dc8]">
            How it works
          </a>
          <Link to="/login" className="transition hover:text-[#355dc8]">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  )
}

export function LandingPage() {
  return (
    <main className="landing-surface min-h-screen">
      <div className="landing-paper-noise" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[22rem] bg-[radial-gradient(circle_at_top,rgba(53,93,200,0.06),transparent_54%)]" />

      <Header />
      <HeroSection />
      <ProofSection />
      <FlowSection />
      <AudienceSection />
      <TrustSection />
      <ClosingSection />
      <Footer />
    </main>
  )
}

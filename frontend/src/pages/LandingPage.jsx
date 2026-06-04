import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'

import trustedPersonOne from '../assets/landing/05-12-21-happy-people.jpg'
import trustedPersonTwo from '../assets/landing/charlotte-triggs-headshot-7ef4504afc244ec99096e5fc0c1a3b63.jpg'
import dhitiAvatar from '../assets/landing/dhiti-avatar.png'
import trustedPersonThree from '../assets/landing/mk21-0009_staffportraits_people_lisa-vu_1082.jpg'
import { BrandMark } from '../components/branding/BrandMark'

const navItems = ['Features', 'How It Works', 'Documentation']

const trustedAvatars = [
  { src: trustedPersonOne, position: '44% 28%' },
  { src: trustedPersonTwo, position: '50% 18%' },
  { src: trustedPersonThree, position: '50% 24%' },
]

const features = [
  {
    title: 'Document Intelligence',
    description: 'Upload PDFs and ask questions in natural language.',
    icon: 'document',
  },
  {
    title: 'AI Memory',
    description: 'Dhiti remembers important information across conversations.',
    icon: 'memory',
  },
  {
    title: 'Conversation History',
    description: 'Access and continue previous conversations anytime.',
    icon: 'history',
  },
  {
    title: 'Document Mode',
    description: 'Switch between general AI chat and document-focused answers.',
    icon: 'toggle',
  },
]

const steps = [
  ['Step 1: Upload Document', 'Upload PDFs or documents to Dhiti securely.'],
  ['Step 2: Ask Questions', 'Ask anything in natural language about your documents.'],
  ['Step 3: Get Accurate Answers', 'Dhiti retrieves context and generates grounded answers.'],
  ['Step 4: Continue The Conversation', 'Keep chatting with memory and conversation history.'],
]

function Icon({ kind, className = 'h-6 w-6' }) {
  if (kind === 'document') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h4" />
      </svg>
    )
  }

  if (kind === 'memory') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3a4 4 0 0 0-4 4v.3A4.5 4.5 0 0 0 5 15.6 4 4 0 0 0 12 18a4 4 0 0 0 7-2.4 4.5 4.5 0 0 0-3-8.3V7a4 4 0 0 0-4-4Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v11M8 9.5H6.5M17.5 9.5H16M8.5 15.5H7M17 15.5h-1.5" />
      </svg>
    )
  }

  if (kind === 'history') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v4.6h4.6M12 8v4l3 2" />
      </svg>
    )
  }

  if (kind === 'toggle') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="7" width="18" height="10" rx="5" />
        <circle cx="15.5" cy="12" r="3" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (kind === 'upload') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15V4m0 0L8 8m4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
      </svg>
    )
  }

  if (kind === 'chat') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H11l-4 4v-4A2.5 2.5 0 0 1 5 12.5v-6Z" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
    </svg>
  )
}

function ArrowIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M8 5.8v12.4c0 .7.8 1.1 1.4.7l9.2-6.2c.5-.3.5-1.1 0-1.4L9.4 5.1C8.8 4.7 8 5.1 8 5.8Z" />
    </svg>
  )
}

function SectionReveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function HeroMockup({ mockupX, mockupY }) {
  return (
    <motion.div style={{ x: mockupX, y: mockupY }} className="relative h-[590px] w-full min-w-[900px] max-w-[900px] max-lg:min-w-0">
      <div className="absolute right-[-120px] top-[50px] z-10 h-[500px] w-[500px] rounded-full bg-[#B794F4]/20 blur-[140px]" />
      <div className="pointer-events-none absolute left-[72px] top-[150px] z-[1] h-[260px] w-[510px] rounded-full border border-[#E6DAFF]/60 opacity-60" />
      <div className="pointer-events-none absolute left-[170px] top-[82px] z-[1] h-[360px] w-[690px] rounded-full border border-[#EEE7FF]/70 opacity-70" />

      <div className="absolute left-0 top-[36px] z-20 h-[520px] w-[720px] max-w-[720px] overflow-hidden rounded-[32px] border border-black/5 bg-white shadow-[0_20px_80px_rgba(0,0,0,0.08)] max-lg:w-full">
        <div className="grid h-full grid-cols-[180px_1fr]">
          <aside className="border-r border-[#EAEAF3] bg-[#FBFBFE] p-5">
            <button className="mb-8 inline-flex h-9 items-center gap-2 rounded-lg border border-[#EAEAF3] bg-white px-3 text-[11px] font-semibold text-[#0F172A] shadow-[0_10px_24px_-20px_rgba(0,0,0,0.16)]">
              <span className="text-[#7C5CFF]">+</span>
              New Chat
            </button>
            <p className="mb-4 text-[10px] font-semibold uppercase text-[#94A3B8]">Today</p>
            {['Machine Learning Guide', 'Research Paper Analysis', 'Data Structures Notes', 'Project Documentation', 'Statistics Handbook'].map((item, index) => (
              <div
                key={item}
                className={`mb-3 rounded-xl px-3 py-2.5 ${index === 0 ? 'bg-[#F4F0FF] text-[#7C5CFF]' : 'text-[#64748B]'}`}
              >
                <p className="truncate text-xs font-semibold">{item}</p>
                <p className="mt-1 text-[10px] text-[#94A3B8]">{index === 0 ? '2 min ago' : `${index + 1} days ago`}</p>
              </div>
            ))}
            <p className="mt-7 text-xs font-semibold text-[#64748B]">View all history <span className="text-[#7C5CFF]">-&gt;</span></p>
          </aside>

          <div className="relative p-5">
            <div className="mb-6 flex items-center justify-between gap-3">
              <button className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#EAEAF3] bg-white px-3 text-[11px] font-semibold text-[#334155] shadow-[0_10px_24px_-20px_rgba(0,0,0,0.14)]">
                <Icon kind="upload" className="h-4 w-4 text-[#7C5CFF]" />
                Upload Document
              </button>
              <div className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-[#0F172A]">
                <span className="relative h-5 w-9 rounded-full bg-[#7C5CFF]">
                  <span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-white" />
                </span>
                Document Mode
              </div>
            </div>

            <div className="relative z-[10] mb-7 mr-[86px] flex items-center gap-3 rounded-xl border border-[#EAEAF3] bg-white p-3 shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#EF4444] text-xs font-bold text-white">PDF</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#0F172A]">Machine Learning Guide.pdf</p>
                <p className="mt-1 text-xs text-[#64748B]">12.4 MB - 45 pages</p>
              </div>
              <span className="text-[#64748B]">x</span>
            </div>

            <div className="absolute right-[120px] top-[210px] z-[10] w-[230px] rounded-2xl rounded-br-md bg-[#F4F0FF] px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
              Summarize this PDF
              <p className="mt-1 text-right text-[10px] font-medium text-[#64748B]">10:32 AM</p>
            </div>

          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-[-8px] right-[-130px] z-30 hidden md:block">
        <img
          src={dhitiAvatar}
          alt="Dhiti AI assistant"
          className="h-[580px] w-auto -translate-x-10 object-contain"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 85%, rgba(0,0,0,.7) 95%, transparent 100%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 85%, rgba(0,0,0,.7) 95%, transparent 100%)',
          }}
        />
      </div>

      <div className="pointer-events-none absolute left-[204px] top-[330px] z-40 flex max-w-[326px] items-start gap-3">
        <img src={dhitiAvatar} alt="" className="h-8 w-8 rounded-full object-cover object-top" />
        <div className="w-[326px] rounded-[20px] rounded-bl-md border border-[#EAEAF3] bg-white px-3.5 py-2 text-[10.5px] leading-[17px] text-[#334155] shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
          This document discusses machine learning techniques including supervised, unsupervised, and reinforcement learning...
          <div className="mt-3 text-[10px] text-[#94A3B8]">10:33 AM</div>
          <div className="mt-3 flex gap-4 text-[#64748B]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm0 0 4.6-7.2A2 2 0 0 1 15.2 5v4h3.4a2 2 0 0 1 2 2.3l-1.1 7a2 2 0 0 1-2 1.7H7" />
            </svg>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 13V4h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3Zm0 0-4.6 7.2A2 2 0 0 1 8.8 19v-4H5.4a2 2 0 0 1-2-2.3l1.1-7a2 2 0 0 1 2-1.7H17" />
            </svg>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute left-[210px] top-[464px] z-40 h-14 w-[470px] rounded-[18px] border border-[#EAEAF3] bg-white px-5 py-4 text-xs text-[#94A3B8] shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
        Ask anything about your document...
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg bg-[#7C5CFF] text-white">-&gt;</span>
      </div>

      <p className="pointer-events-none absolute left-[210px] top-[536px] z-40 w-[470px] text-center text-[10px] text-[#A8B0C0]">
        Dhiti uses RAG to provide accurate, context-aware answers.
      </p>
    </motion.div>
  )
}

function HeroSection() {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothX = useSpring(mouseX, { stiffness: 80, damping: 24 })
  const smoothY = useSpring(mouseY, { stiffness: 80, damping: 24 })
  const mockupX = useTransform(smoothX, [-0.5, 0.5], [-4, 4])
  const mockupY = useTransform(smoothY, [-0.5, 0.5], [-3, 3])

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  return (
    <section onMouseMove={handleMouseMove} className="relative min-h-[620px] overflow-hidden px-5 pb-0 pt-6 sm:px-8 lg:px-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[#FCFBFF]" />
        <div className="absolute right-[15%] top-[5%] h-[500px] w-[500px] rounded-full bg-[#A78BFA]/15 blur-[140px]" />
        <div className="absolute left-[10%] top-[30%] h-[350px] w-[350px] rounded-full bg-[#C4B5FD]/10 blur-[120px]" />
        <div className="absolute right-[30%] bottom-[10%] h-[250px] w-[250px] rounded-full bg-[#DDD6FE]/20 blur-[100px]" />
        <span className="absolute left-[36%] top-[63%] hidden h-3 w-3 rounded-full bg-[#C7AAFF]/10 lg:block" />
        <span className="absolute right-[2.5%] top-[33%] hidden h-2.5 w-2.5 rounded-full bg-[#D5C7FF]/10 lg:block" />
        <span className="absolute right-[7%] top-[21%] hidden h-1.5 w-1.5 rounded-full bg-[#7C5CFF]/10 lg:block" />
      </div>

      <div className="relative mx-auto grid min-h-[560px] max-w-[1400px] items-center gap-10 lg:grid-cols-[530px_minmax(0,1fr)]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="-mt-6 max-w-[570px] lg:-ml-8"
        >
          <h1 className="max-w-[570px] font-['Inter'] text-[3.05rem] font-extrabold leading-[0.94] tracking-[-0.04em] text-[#0F172A] sm:text-[3.35rem] xl:text-[3.65rem]">
            <span className="block whitespace-nowrap">Your Intelligent</span>
            <span className="block whitespace-nowrap">Document Assistant</span>
          </h1>
          <p className="mt-8 max-w-[420px] text-[18px] leading-[42px] text-[#64748B]">
            Upload documents, ask questions naturally, retrieve accurate information, and maintain contextual conversations with AI-powered memory.
          </p>
          <div className="mt-10 flex flex-wrap gap-5">
            <Link
              to="/register"
              className="inline-flex h-14 items-center gap-4 rounded-xl bg-[#7C5CFF] px-7 text-base font-bold text-white shadow-[0_18px_34px_-18px_rgba(124,92,255,0.9)] transition hover:-translate-y-0.5 hover:bg-[#6F4EF3]"
            >
              Get Started
              <ArrowIcon />
            </Link>
            <Link
              to="/login"
              className="inline-flex h-14 items-center gap-4 rounded-xl border border-[#DADAE8] bg-white/80 px-7 text-base font-bold text-[#5B3FDB] transition hover:-translate-y-0.5 hover:border-[#C9BDFE] hover:bg-white"
            >
              <PlayIcon />
              View Demo
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-5">
            <div className="flex -space-x-3">
              {trustedAvatars.map((avatar, index) => (
                <img
                  key={index}
                  src={avatar.src}
                  alt=""
                  className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-sm"
                  style={{ objectPosition: avatar.position }}
                />
              ))}
              <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-white bg-[#7C5CFF] text-sm font-bold text-white shadow-sm">+2.5k</span>
            </div>
            <p className="max-w-[245px] text-sm leading-6 text-[#64748B]">Trusted by researchers, students and professionals</p>
          </div>
        </motion.div>

        <motion.div className="lg:-ml-2 xl:-ml-4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease: 'easeOut' }}>
          <HeroMockup mockupX={mockupX} mockupY={mockupY} />
        </motion.div>
      </div>
    </section>
  )
}

function FeatureCards() {
  return (
    <section id="features" className="px-5 py-10 sm:px-8 lg:px-10">
      <div className="mx-auto grid max-w-[1360px] gap-6 md:grid-cols-2 xl:grid-cols-4">
        {features.map((feature, index) => (
          <SectionReveal key={feature.title} delay={index * 0.06}>
            <motion.article
              whileHover={{ y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full rounded-[22px] border border-[#EAEAF3] bg-white p-7 shadow-[0_16px_50px_-42px_rgba(15,23,42,0.35)] transition hover:border-[#CFC6FF] hover:shadow-[0_24px_62px_-42px_rgba(124,92,255,0.32)]"
            >
              <div className="mb-7 grid h-16 w-16 place-items-center rounded-2xl bg-[#F4F0FF] text-[#7C5CFF]">
                <Icon kind={feature.icon} />
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">{feature.title}</h3>
              <p className="mt-4 text-base leading-7 text-[#64748B]">{feature.description}</p>
            </motion.article>
          </SectionReveal>
        ))}
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="px-5 py-12 sm:px-8 lg:px-10">
      <SectionReveal className="mx-auto max-w-[1360px] text-center">
        <h2 className="text-4xl font-bold text-[#0F172A] sm:text-[42px]">How It Works</h2>
      </SectionReveal>
      <div className="mx-auto mt-12 grid max-w-[1180px] gap-8 md:grid-cols-4">
        {steps.map(([title, description], index) => (
          <SectionReveal key={title} delay={index * 0.08} className="relative text-center">
            {index < steps.length - 1 ? (
              <div className="absolute left-[58%] top-8 hidden h-px w-[84%] bg-gradient-to-r from-[#CFC6FF] to-[#CFC6FF]/40 md:block" />
            ) : null}
            <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-[#EAEAF3] bg-[#F8F6FF] text-[#7C5CFF] shadow-sm">
              <Icon kind={index === 0 ? 'upload' : index === 1 ? 'chat' : index === 2 ? 'spark' : 'history'} className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-sm font-bold text-[#0F172A]">{title}</h3>
            <p className="mx-auto mt-3 max-w-[210px] text-sm leading-6 text-[#64748B]">{description}</p>
          </SectionReveal>
        ))}
      </div>
    </section>
  )
}

function DemoSection() {
  const demoRows = [
    ['user', 'What is RAG?', '10:40 AM'],
    ['assistant', 'RAG stands for Retrieval-Augmented Generation. It combines information retrieval from external sources with large language models to generate accurate, context-aware responses.', '10:41 AM'],
    ['user', 'Summarize chapter 3.', '10:45 AM'],
    ['assistant', 'Chapter 3 focuses on neural networks. It covers artificial neurons, activation functions, forward propagation, and the basics of training using backpropagation.', '10:46 AM'],
  ]

  return (
    <section id="demo" className="px-5 py-12 sm:px-8 lg:px-10">
      <SectionReveal className="mx-auto max-w-[1360px] text-center">
        <h2 className="text-4xl font-bold text-[#0F172A] sm:text-[42px]">Try Dhiti in Action</h2>
      </SectionReveal>
      <SectionReveal className="mx-auto mt-8 max-w-[1360px] overflow-hidden rounded-[24px] border border-[#EAEAF3] bg-white shadow-[0_24px_80px_-56px_rgba(15,23,42,0.38)]">
        <div className="grid min-h-[320px] md:grid-cols-[285px_1fr]">
          <aside className="border-b border-[#EAEAF3] bg-[#FBFBFE] p-5 md:border-b-0 md:border-r">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">Conversations</h3>
              <span className="text-[#64748B]">⌕</span>
            </div>
            {['RAG Explanation', 'Chapter 3 Summary', 'Key Takeaways', 'Model Comparison'].map((item, index) => (
              <div key={item} className={`mb-2 rounded-lg px-3 py-2 ${index === 0 ? 'bg-[#F4F0FF] text-[#7C5CFF]' : 'text-[#64748B]'}`}>
                <p className="text-sm font-semibold">{item}</p>
                <p className="mt-1 text-[10px] text-[#94A3B8]">{index === 0 ? '10:40 AM' : index === 1 ? '10:45 AM' : index === 2 ? 'Yesterday' : '2 days ago'}</p>
              </div>
            ))}
            <p className="mt-9 text-sm font-semibold text-[#64748B]">View all history <span className="text-[#7C5CFF]">→</span></p>
          </aside>
          <div className="relative p-6">
            <div className="space-y-4 pb-20">
              {demoRows.map(([role, message, time], index) => (
                <motion.div
                  key={`${role}-${index}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.5 }}
                  transition={{ duration: 0.45, delay: index * 0.18 }}
                  className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'} gap-3`}
                >
                  {role === 'assistant' ? <img src={dhitiAvatar} alt="" className="mt-1 h-9 w-9 rounded-full object-cover object-top" /> : null}
                  <div className={`max-w-[720px] rounded-2xl px-4 py-3 text-sm leading-6 ${role === 'user' ? 'bg-[#F4F0FF] text-[#0F172A]' : 'border border-[#EAEAF3] bg-white text-[#334155] shadow-sm'}`}>
                    {message}
                    <p className="mt-1 text-right text-[10px] text-[#94A3B8]">{time}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="absolute bottom-5 left-6 right-6 rounded-xl border border-[#EAEAF3] bg-white px-4 py-3 text-sm text-[#94A3B8] shadow-sm">
              Ask anything about your documents...
              <span className="absolute right-3 top-2.5 grid h-8 w-8 place-items-center rounded-lg bg-[#7C5CFF] text-white">↗</span>
            </div>
            <p className="absolute bottom-1 left-0 right-0 text-center text-xs text-[#B0B6C3]">Dhiti uses your uploaded documents and memory to answer accurately.</p>
          </div>
        </div>
      </SectionReveal>
    </section>
  )
}

function CtaSection() {
  return (
    <section className="px-5 py-10 sm:px-8 lg:px-10">
      <SectionReveal className="mx-auto max-w-[1360px] overflow-hidden rounded-[24px] border border-[#EAEAF3] bg-[#F8F6FF] p-8 shadow-[0_24px_80px_-58px_rgba(124,92,255,0.38)]">
        <motion.div
          animate={{ opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute h-32 w-32 rounded-full bg-[#7C5CFF]/10 blur-3xl"
        />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-8">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-white text-[#7C5CFF] shadow-sm">
              <Icon kind="spark" className="h-10 w-10" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-[#0F172A] sm:text-[36px]">Start Chatting With Your Documents</h2>
              <p className="mt-3 text-base text-[#64748B]">Upload, ask, and discover insights with Dhiti, your AI document assistant.</p>
            </div>
          </div>
          <Link to="/app" className="inline-flex h-14 shrink-0 items-center justify-center gap-3 rounded-xl bg-[#7C5CFF] px-9 text-base font-bold text-white shadow-[0_18px_34px_-18px_rgba(124,92,255,0.78)] transition hover:-translate-y-0.5 hover:bg-[#6F4EF3]">
            Launch Dhiti
            <ArrowIcon />
          </Link>
        </div>
      </SectionReveal>
    </section>
  )
}

export function LandingPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFC] font-['Inter'] text-[#0F172A]">
      <div className="relative z-40 px-5 pt-5 sm:px-8 lg:px-10">
        <header className="mx-auto flex max-w-[1440px] items-center justify-between rounded-[20px] border border-[#EAEAF3]/90 bg-white/88 px-5 py-4 shadow-[0_16px_60px_-42px_rgba(15,23,42,0.36)] backdrop-blur-xl">
          <BrandMark compact />
          <nav className="hidden items-center gap-16 text-sm font-semibold text-[#0F172A]/80 lg:flex">
            {navItems.map((item) => (
              <a key={item} href={`#${item === 'Features' ? 'features' : item === 'How It Works' ? 'how-it-works' : 'demo'}`} className="transition hover:text-[#7C5CFF]">
                {item}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F4F0FF] sm:inline-flex">
              Sign In
            </Link>
            <Link to="/register" className="inline-flex h-11 items-center gap-3 rounded-xl bg-[#7C5CFF] px-5 text-sm font-bold text-white shadow-[0_14px_28px_-18px_rgba(124,92,255,0.8)] transition hover:-translate-y-0.5 hover:bg-[#6F4EF3]">
              Get Started
              <ArrowIcon />
            </Link>
          </div>
        </header>
      </div>

      <HeroSection />
      <FeatureCards />
      <HowItWorks />
      <DemoSection />
      <CtaSection />

      <footer className="px-5 pb-8 pt-4 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-5 border-t border-[#EAEAF3] pt-7 text-sm text-[#64748B] md:flex-row md:items-center md:justify-between">
          <p>© 2026 Dhiti. All rights reserved.</p>
          <div className="flex gap-12">
            <a href="#demo" className="hover:text-[#7C5CFF]">Documentation</a>
            <a href="#features" className="hover:text-[#7C5CFF]">GitHub</a>
            <a href="#features" className="hover:text-[#7C5CFF]">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </main>
  )
}

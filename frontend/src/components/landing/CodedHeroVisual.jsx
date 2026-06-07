import { motion, useReducedMotion } from 'framer-motion'

function flowTransition(delay = 0, shouldReduceMotion = false, duration = 0.6) {
  return shouldReduceMotion
    ? { duration: 0 }
    : {
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }
}

function HighlightedPassage({ lines, compact = false, className = '' }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className={`${compact ? 'space-y-1.5' : 'space-y-2'} ${className}`}>
      {lines.map((line, index) => (
        <div
          key={`${line.width}-${index}`}
          className={`relative overflow-hidden rounded-full ${compact ? 'h-1.5' : 'h-2'} bg-[rgba(198,204,212,0.44)]`}
          style={{ width: `${line.track}%` }}
        >
          <motion.span
            className="landing-selection absolute inset-y-0 left-0 rounded-full"
            initial={shouldReduceMotion ? { scaleX: 1, transformOrigin: 'left center' } : { scaleX: 0, transformOrigin: 'left center' }}
            animate={{ scaleX: 1 }}
            transition={flowTransition(0.26 + index * 0.06, shouldReduceMotion, 0.5)}
            style={{ width: `${line.width}%` }}
          />
        </div>
      ))}
    </div>
  )
}

function SourceDocumentCard({ title, fileType, lines, selectedLines, className = '' }) {
  return (
    <div className={`rounded-[14px] border border-[rgba(27,37,49,0.1)] bg-[rgba(255,255,255,0.86)] px-4 py-4 shadow-[0_12px_28px_-24px_rgba(31,43,62,0.24)] ${className}`}>
      <p className="text-[12px] font-medium tracking-[-0.01em] text-[#253140]">{title}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#748190]">{fileType}</p>
      <div className="mt-4 space-y-2">
        {lines.map((width, index) => (
          <div key={`${title}-${index}`} className="h-[2px] rounded-full bg-[rgba(196,201,208,0.7)]" style={{ width: `${width}%` }} />
        ))}
      </div>
      <div className="mt-4 rounded-[10px] bg-[rgba(61,99,200,0.08)] px-3 py-2">
        <HighlightedPassage
          compact
          lines={selectedLines.map((width) => ({ track: 100, width }))}
        />
      </div>
    </div>
  )
}

function PassageCard({ lines, className = '' }) {
  return (
    <div className={`rounded-[14px] border border-[rgba(27,37,49,0.08)] bg-[rgba(255,255,255,0.82)] px-4 py-4 shadow-[0_12px_28px_-24px_rgba(31,43,62,0.2)] ${className}`}>
      <HighlightedPassage lines={lines} />
      <div className="mt-3 space-y-2">
        {[82, 90, 70].map((width, index) => (
          <div key={`${width}-${index}`} className="h-[2px] rounded-full bg-[rgba(208,212,218,0.72)]" style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
  )
}

function EvidenceCard({ title, section, label, className = '' }) {
  return (
    <div className={`rounded-[14px] border border-[rgba(27,37,49,0.08)] bg-[rgba(255,255,255,0.86)] px-4 py-4 shadow-[0_12px_28px_-24px_rgba(31,43,62,0.18)] ${className}`}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border border-[rgba(61,99,200,0.14)] bg-[rgba(61,99,200,0.05)] text-[#3d63c8]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h4" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-medium tracking-[-0.01em] text-[#253140]">{title}</p>
          <p className="mt-1 text-[11px] text-[#5f6b78]">{section}</p>
          <span className="mt-3 inline-flex rounded-[8px] bg-[rgba(61,99,200,0.08)] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#3d63c8]">
            {label}
          </span>
        </div>
      </div>
    </div>
  )
}

function EvidenceChip({ title, section, index }) {
  return (
    <div className="flex items-center gap-2.5 rounded-[12px] border border-[rgba(27,37,49,0.06)] bg-[rgba(255,255,255,0.72)] px-3 py-2.5">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] border border-[rgba(61,99,200,0.14)] bg-[rgba(61,99,200,0.05)] text-[#3d63c8]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h4" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-medium leading-4 text-[#253140]">{title}</p>
        <p className="mt-0.5 text-[9.5px] text-[#647180]">{section}</p>
      </div>
      <span className="rounded-[8px] bg-[rgba(61,99,200,0.08)] px-2 py-1 text-[9px] font-semibold text-[#3d63c8]">{index}</span>
    </div>
  )
}

function AnswerCard({ className = '' }) {
  return (
    <div className={`rounded-[18px] border border-[rgba(27,37,49,0.1)] bg-[rgba(255,255,255,0.84)] px-4 py-4 shadow-[0_16px_34px_-28px_rgba(31,43,62,0.24)] ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#355dc8] text-white shadow-[0_14px_28px_-20px_rgba(53,93,200,0.6)]">
          <span className="landing-display text-[1.35rem]">D</span>
        </span>
        <div>
          <p className="text-[0.95rem] font-semibold tracking-[-0.01em] text-[#355dc8]">Answer</p>
        </div>
      </div>

      <p className="mt-4 max-w-[19ch] text-[14px] leading-8 text-[#22303f]">
        Yes. The agreement allows subcontracting with prior written approval and requires vendors to meet the security standards outlined in the policy.
      </p>

      <div className="mt-5 border-t border-[rgba(27,37,49,0.08)] pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#697785]">Evidence</p>
        <div className="mt-3 space-y-2">
          <EvidenceChip title="Vendor Agreement" section="Section 4.2" index="01" />
          <EvidenceChip title="SOW - Project Orion" section="Section 3.1" index="02" />
          <EvidenceChip title="Security Policy" section="Section 2.4" index="03" />
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-2.5 rounded-[14px] border border-[rgba(27,37,49,0.06)] bg-[linear-gradient(180deg,rgba(255,255,255,0.56),rgba(245,248,252,0.8))] px-3 py-2.5 text-[#516171]">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] border border-[rgba(61,99,200,0.14)] bg-[rgba(61,99,200,0.05)] text-[#3d63c8]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 5 6v6c0 5 3 7.5 7 9 4-1.5 7-4 7-9V6l-7-3Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="m9.5 12 1.8 1.8 3.6-4.1" />
          </svg>
        </span>
        <p className="text-[10.5px] leading-5">
          All answers are grounded <span className="font-semibold text-[#355dc8]">in your documents.</span>
        </p>
      </div>
    </div>
  )
}

function RetrievalLine({ path, delay = 0, solid = false }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.path
      d={path}
      fill="none"
      stroke={solid ? '#355dc8' : 'rgba(61, 99, 200, 0.96)'}
      strokeWidth={solid ? 2.2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={solid ? undefined : '2 7'}
      initial={shouldReduceMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={flowTransition(delay, shouldReduceMotion, 0.62)}
    />
  )
}

const sources = [
  {
    title: 'Vendor Agreement',
    fileType: 'PDF',
    lines: [86, 90, 88, 78, 68, 55, 64, 50],
    selectedLines: [96, 84, 72],
    desktopPosition: 'left-[3%] top-[16%] w-[18%]',
    mobileDelay: 0.1,
  },
  {
    title: 'SOW - Project Orion',
    fileType: 'DOCX',
    lines: [84, 92, 86, 76, 70, 64, 58, 52],
    selectedLines: [92, 76, 64],
    desktopPosition: 'left-[0%] top-[43%] w-[18%]',
    mobileDelay: 0.18,
  },
  {
    title: 'Security Policy',
    fileType: 'PDF',
    lines: [80, 84, 74, 70, 64, 56, 52, 48],
    selectedLines: [88, 72, 58],
    desktopPosition: 'left-[3%] top-[70%] w-[18%]',
    mobileDelay: 0.26,
  },
]

const passages = [
  {
    lines: [
      { track: 100, width: 92 },
      { track: 92, width: 84 },
      { track: 88, width: 68 },
    ],
    desktopPosition: 'left-[28%] top-[22%] w-[20%]',
  },
  {
    lines: [
      { track: 100, width: 94 },
      { track: 94, width: 80 },
      { track: 90, width: 72 },
    ],
    desktopPosition: 'left-[28%] top-[49%] w-[20%]',
  },
  {
    lines: [
      { track: 100, width: 90 },
      { track: 94, width: 78 },
      { track: 88, width: 60 },
    ],
    desktopPosition: 'left-[28%] top-[76%] w-[20%]',
  },
]

const evidence = [
  { title: 'Vendor Agreement', section: 'Section 4.2', label: 'Evidence 01', desktopPosition: 'left-[58%] top-[20%] w-[15%]' },
  { title: 'SOW - Project Orion', section: 'Section 3.1', label: 'Evidence 02', desktopPosition: 'left-[58%] top-[47%] w-[15%]' },
  { title: 'Security Policy', section: 'Section 2.4', label: 'Evidence 03', desktopPosition: 'left-[58%] top-[74%] w-[15%]' },
]

const sourceToPassagePaths = [
  'M 176 176 C 218 176, 228 120, 290 120',
  'M 156 366 C 214 366, 228 312, 290 312',
  'M 176 558 C 218 558, 228 504, 290 504',
]

const passageToEvidencePaths = [
  'M 480 120 C 534 120, 548 120, 586 120',
  'M 480 312 C 534 312, 548 312, 586 312',
  'M 480 504 C 534 504, 548 504, 586 504',
]

const evidenceToAnswerPaths = [
  'M 734 146 C 792 146, 788 266, 836 266',
  'M 734 338 C 792 338, 788 338, 836 338',
  'M 734 530 C 792 530, 788 410, 836 410',
]

function DesktopLabel({ className = '', children }) {
  return <p className={`absolute text-[10px] font-semibold uppercase tracking-[0.24em] text-[#6c7988] ${className}`}>{children}</p>
}

export function CodedHeroVisual() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="relative">
      <div className="relative hidden h-[39rem] w-full min-w-[52rem] max-w-[55rem] lg:block">
        <DesktopLabel className="left-[8%] top-[6%]">Sources</DesktopLabel>
        <DesktopLabel className="left-[31%] top-[6%]">Retrieved Passages</DesktopLabel>
        <DesktopLabel className="left-[62%] top-[6%]">Evidence</DesktopLabel>
        <DesktopLabel className="left-[84%] top-[6%]">Answer</DesktopLabel>

        <svg viewBox="0 0 1080 680" className="pointer-events-none absolute inset-0 h-full w-full">
          {sourceToPassagePaths.map((path, index) => (
            <RetrievalLine key={path} path={path} delay={0.3 + index * 0.08} />
          ))}
          {passageToEvidencePaths.map((path, index) => (
            <RetrievalLine key={path} path={path} delay={0.46 + index * 0.08} />
          ))}
          {evidenceToAnswerPaths.map((path, index) => (
            <RetrievalLine key={path} path={path} delay={0.6 + index * 0.08} solid />
          ))}

          {[{ x: 176, y: 176 }, { x: 156, y: 366 }, { x: 176, y: 558 }, { x: 290, y: 120 }, { x: 290, y: 312 }, { x: 290, y: 504 }, { x: 586, y: 120 }, { x: 586, y: 312 }, { x: 586, y: 504 }].map(
            (point, index) => (
              <motion.circle
                key={`${point.x}-${point.y}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#355dc8"
                initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={flowTransition(0.34 + index * 0.03, shouldReduceMotion, 0.34)}
              />
            ),
          )}

          <motion.path
            d="M 836 338 H 868"
            fill="none"
            stroke="#355dc8"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={shouldReduceMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={flowTransition(0.8, shouldReduceMotion, 0.4)}
          />
          <motion.path
            d="M 860 330 L 872 338 L 860 346"
            fill="none"
            stroke="#355dc8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={shouldReduceMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={flowTransition(0.84, shouldReduceMotion, 0.32)}
          />
        </svg>

        {sources.map((source, index) => (
          <motion.div
            key={source.title}
            initial={shouldReduceMotion ? false : { opacity: 0, x: -16, y: 14 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={flowTransition(0.08 + index * 0.08, shouldReduceMotion)}
            className={`absolute ${source.desktopPosition}`}
          >
            <SourceDocumentCard title={source.title} fileType={source.fileType} lines={source.lines} selectedLines={source.selectedLines} />
          </motion.div>
        ))}

        {passages.map((passage, index) => (
          <motion.div
            key={passage.desktopPosition}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={flowTransition(0.22 + index * 0.08, shouldReduceMotion)}
            className={`absolute ${passage.desktopPosition}`}
          >
            <PassageCard lines={passage.lines} />
          </motion.div>
        ))}

        {evidence.map((item, index) => (
          <motion.div
            key={item.title}
            initial={shouldReduceMotion ? false : { opacity: 0, x: 12, y: 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={flowTransition(0.42 + index * 0.08, shouldReduceMotion)}
            className={`absolute ${item.desktopPosition}`}
          >
            <EvidenceCard title={item.title} section={item.section} label={item.label} />
          </motion.div>
        ))}

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={flowTransition(0.68, shouldReduceMotion)}
          className="absolute left-[71.5%] top-[17%] w-[24.5%]"
        >
          <AnswerCard />
        </motion.div>
      </div>

      <div className="space-y-4 lg:hidden">
        <div className="space-y-3">
          {sources.map((source) => (
            <motion.div
              key={source.title}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={flowTransition(source.mobileDelay, shouldReduceMotion)}
            >
              <SourceDocumentCard title={source.title} fileType={source.fileType} lines={source.lines.slice(0, 6)} selectedLines={source.selectedLines} />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={flowTransition(0.24, shouldReduceMotion)}
          className="rounded-[22px] border border-[rgba(27,37,49,0.08)] bg-[rgba(255,255,255,0.72)] px-4 py-4"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6c7988]">Retrieved Passages</p>
          <div className="mt-4 space-y-3">
            {passages.map((passage) => (
              <PassageCard key={passage.desktopPosition} lines={passage.lines} />
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={flowTransition(0.34, shouldReduceMotion)}
          className="rounded-[22px] border border-[rgba(27,37,49,0.08)] bg-[rgba(255,255,255,0.72)] px-4 py-4"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6c7988]">Evidence</p>
          <div className="mt-4 space-y-3">
            {evidence.map((item) => (
              <EvidenceCard key={item.title} title={item.title} section={item.section} label={item.label} />
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={flowTransition(0.42, shouldReduceMotion)}
        >
          <AnswerCard />
        </motion.div>
      </div>
    </div>
  )
}

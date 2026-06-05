import { motion } from 'framer-motion'
import { Construction } from 'lucide-react'

export function AdminPlaceholderPage({ title = 'Admin Area' }) {
  return (
    <div className="grid min-h-[calc(100vh-160px)] place-items-center">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl rounded-[28px] border border-white bg-white p-8 text-center shadow-[0_24px_70px_-54px_rgba(17,24,39,0.44)]"
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-[22px] bg-[#F4F0FF] text-[#7C3AED]">
          <Construction className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-black tracking-[-0.04em] text-[#111827]">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-[#6B7280]">
          This admin workspace is ready for the next backend contract. Dashboard and user management are live.
        </p>
      </motion.section>
    </div>
  )
}

import { motion } from 'framer-motion'

export function UserMessageBubble({ content, timestamp }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex justify-end"
    >
      <div className="max-w-[min(26rem,74%)] rounded-[16px] rounded-tr-[10px] border border-[rgba(63,99,216,0.12)] bg-[#eef3ff] px-3.5 py-2.5 text-[14px] text-[#1f2937] shadow-[0_10px_22px_-24px_rgba(21,33,51,0.16)]">
        <p className="whitespace-pre-wrap break-words leading-[1.55rem] text-[#213043]">{content}</p>
        <p className="mt-1.5 text-right text-[10px] font-medium uppercase tracking-[0.14em] text-[#8592a5]">{timestamp}</p>
      </div>
    </motion.div>
  )
}

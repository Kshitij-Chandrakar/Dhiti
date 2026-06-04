export function AiMessageBubble({ content, timestamp }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="relative mt-1 h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#c35bef] to-[#EC4899] shadow-[0_8px_16px_-10px_rgba(139,92,246,0.9)]">
        <span className="absolute inset-[7px] rounded-full bg-white/90" />
      </span>
      <div className="max-w-[88%] rounded-[1.35rem] rounded-bl-md border border-[#eee9f1] bg-white px-4 py-3 text-sm text-[#514758] shadow-[0_14px_34px_-28px_rgba(53,35,68,0.45)] sm:max-w-[72%]">
        <p className="leading-6">{content}</p>
        <p className="mt-2 text-[10px] font-semibold text-[#a097a6]">{timestamp}</p>
      </div>
    </div>
  )
}

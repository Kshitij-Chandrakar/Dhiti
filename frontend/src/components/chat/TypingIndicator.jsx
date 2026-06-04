export function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5">
      <span className="relative mt-1 h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#c35bef] to-[#EC4899]">
        <span className="absolute inset-[7px] rounded-full bg-white/90" />
      </span>
      <div className="inline-flex items-center gap-2 rounded-[1.35rem] rounded-bl-md border border-[#eee9f1] bg-white px-4 py-3 shadow-sm">
        <span className="text-xs font-semibold text-[#807587]">Dhiti is thinking</span>
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  )
}

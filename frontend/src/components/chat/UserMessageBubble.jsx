export function UserMessageBubble({ content, timestamp }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[88%] rounded-[1.35rem] rounded-br-md bg-gradient-to-br from-[#8B5CF6] via-[#b85de9] to-[#EC4899] px-4 py-3 text-sm text-white shadow-[0_15px_32px_-22px_rgba(139,92,246,0.9)] sm:max-w-[72%]">
        <p className="leading-6">{content}</p>
        <p className="mt-2 text-right text-[10px] font-semibold text-white/70">{timestamp}</p>
      </div>
    </div>
  )
}

import { Skeleton } from './Skeleton'

export function TypingIndicator({ label = 'Dhiti is reading your context...' }) {
  return (
    <div className="flex items-start gap-2.5">
      <span
        className="relative mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#dbe2ea] bg-[#3559d8] text-[0.9rem] font-semibold text-white shadow-[0_10px_20px_-16px_rgba(53,89,216,0.38)]"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        D
      </span>
      <div className="max-w-[min(36rem,82%)] px-0 py-0">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-[#667286]">{label}</span>
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        <div className="mt-2.5 space-y-2.5">
          <Skeleton className="h-3.5 w-full rounded-full" />
          <Skeleton className="h-3.5 w-5/6 rounded-full" />
          <Skeleton className="h-3.5 w-2/3 rounded-full" />
        </div>
      </div>
    </div>
  )
}

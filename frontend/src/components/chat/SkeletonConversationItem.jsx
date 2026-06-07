import { Skeleton } from './Skeleton'

export function SkeletonConversationItem() {
  return (
    <div className="rounded-[16px] border border-[#e3e8ef] bg-[#fbfcfe] px-4 py-3 shadow-[0_10px_22px_-24px_rgba(22,28,38,0.16)]">
      <Skeleton className="h-3.5 w-3/5 rounded-full" />
      <Skeleton className="mt-3 h-3 w-11/12 rounded-full" />
      <Skeleton className="mt-2 h-2.5 w-2/5 rounded-full" />
    </div>
  )
}

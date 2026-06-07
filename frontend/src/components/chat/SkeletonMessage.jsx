import { Skeleton } from './Skeleton'

export function SkeletonMessage({ role = 'assistant', lines = 3 }) {
  const isAssistant = role === 'assistant'

  return (
    <div className={`flex ${isAssistant ? 'items-start gap-3.5' : 'justify-end'}`}>
      {isAssistant ? (
        <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#dbe2ea] bg-[#3559d8]">
          <Skeleton className="h-3.5 w-3.5 rounded-full" />
        </div>
      ) : null}
      <div
        className={`rounded-[18px] border border-[#e5e7eb] bg-[#fbfbfa] p-4 shadow-[0_12px_26px_-24px_rgba(21,33,51,0.18)] ${
          isAssistant ? 'max-w-[min(46rem,84%)] rounded-tl-[12px]' : 'w-[min(24rem,76%)] rounded-tr-[12px] bg-[#eef2ff]'
        }`}
      >
        <div className="space-y-2.5">
          {Array.from({ length: lines }).map((_, index) => (
            <Skeleton
              key={`${role}-line-${index + 1}`}
              className={`h-3.5 rounded-full ${index === lines - 1 ? 'w-2/3' : index === 0 ? 'w-full' : 'w-5/6'}`}
            />
          ))}
        </div>
        <Skeleton className="mt-4 h-2.5 w-20 rounded-full" />
      </div>
    </div>
  )
}

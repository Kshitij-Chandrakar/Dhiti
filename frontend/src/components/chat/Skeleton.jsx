export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`chat-skeleton ${className}`.trim()} />
}

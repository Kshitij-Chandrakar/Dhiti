export function BrandMark({ compact = false, size = 36, gap = 12 }) {
  const innerSize = Math.round(size * 0.56)
  const dotSize = Math.max(5, Math.round(size * 0.14))

  return (
    <div className={`inline-flex items-center ${compact ? 'text-sm' : 'text-base'}`} style={{ gap }}>
      <span
        className="relative grid place-items-center rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#B45BF3] to-[#EC4899] text-white shadow-luxe"
        style={{ width: size, height: size }}
      >
        <span className="absolute rounded-full bg-white/75" style={{ width: innerSize, height: innerSize }} />
        <span className="relative rounded-full bg-white/95" style={{ width: dotSize, height: dotSize }} />
      </span>
      <span className="font-display font-semibold tracking-tight text-ink-900">Dhiti</span>
    </div>
  )
}

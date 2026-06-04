export function GradientBackdrop({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-hero-glow aurora-grid">
      <div className="pointer-events-none absolute -left-20 top-16 h-64 w-64 rounded-full bg-[#edd2ff]/60 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-[#ffdbef]/80 blur-3xl" />
      <div className="pointer-events-none absolute bottom-8 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#d7c0ff]/55 blur-3xl" />
      <div className="relative z-10">{children}</div>
    </div>
  )
}

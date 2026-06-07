import { motion, useReducedMotion } from 'framer-motion'

export function SectionReveal({
  children,
  as: Component = 'div',
  className = '',
  delay = 0,
  y = 28,
  amount = 0.2,
}) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <Component className={className}>{children}</Component>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

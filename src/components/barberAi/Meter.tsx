import { motion, useReducedMotion } from 'motion/react'

/** Barra de 0 a 100. O número fica sempre escrito ao lado, então ela é decorativa para leitores de tela. */
export function Meter({ value, delay = 0 }: { value: number; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <div aria-hidden="true" className="h-2 overflow-hidden bg-linha">
      <motion.div
        className="h-full origin-left bg-ouro"
        initial={{ scaleX: reduce ? value / 100 : 0 }}
        whileInView={{ scaleX: value / 100 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: [0.23, 1, 0.32, 1] }}
      />
    </div>
  )
}

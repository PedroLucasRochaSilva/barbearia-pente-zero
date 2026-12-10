import { motion, useReducedMotion } from 'motion/react'
import { FACE_OVAL, MESH, type Point } from '@/domain/barberAi/geometry'

interface FaceOverlayProps {
  points: readonly Point[]
  width: number
  height: number
  /** Mostra as linhas uma a uma. */
  animated?: boolean
}

const MEASURES = [[MESH.top, MESH.chin], MESH.cheek, MESH.forehead, MESH.jawLower] as const

/** Os pontos e as linhas que a medição realmente usou, sobre a foto. */
export function FaceOverlay({ points, width, height, animated = false }: FaceOverlayProps) {
  const reduce = useReducedMotion()
  const at = (i: number) => `${points[i]!.x.toFixed(1)} ${points[i]!.y.toFixed(1)}`
  // Pontos como traços de comprimento zero: um elemento só, em vez de 478 círculos.
  const dots = points.map((_, i) => `M${at(i)}h0`).join('')
  const unit = width / 864
  const enter = (order: number) =>
    animated && !reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay: 0.15 + order * 0.35 } }
      : {}

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <motion.path {...enter(0)} d={dots} className="stroke-branco/55" strokeWidth={3 * unit} strokeLinecap="round" />
      <motion.path
        {...enter(1)}
        d={`M${FACE_OVAL.map(at).join('L')}Z`}
        className="fill-none stroke-ouro"
        strokeWidth={2.5 * unit}
        strokeLinejoin="round"
      />
      {MEASURES.map(([a, b], i) => (
        <motion.g key={a} {...enter(i + 2)} className="fill-ouro-claro stroke-ouro-claro">
          <path d={`M${at(a)}L${at(b)}`} strokeWidth={2.5 * unit} strokeDasharray={`${9 * unit} ${7 * unit}`} />
          {[a, b].map((p) => (
            <circle key={p} cx={points[p]!.x} cy={points[p]!.y} r={6 * unit} stroke="none" />
          ))}
        </motion.g>
      ))}
    </svg>
  )
}

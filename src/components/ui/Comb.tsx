import type { ProfilePoint } from '@/data/cuts'
import { cx } from '@/lib/cx'

function lengthAt(profile: readonly ProfilePoint[], height: number): number {
  const next = profile.findIndex(([h]) => h >= height)
  const b = profile[next === -1 ? profile.length - 1 : next]!
  const a = profile[next - 1]
  if (!a || a[0] === b[0]) return b[1]
  return a[1] + ((height - a[0]) / (b[0] - a[0])) * (b[1] - a[1])
}

interface CombProps {
  profile: readonly ProfilePoint[]
  /** Nome do corte, para a descrição lida por leitores de tela. */
  label: string
  teeth?: number
  className?: string
}

/**
 * O pente da marca: cada dente é um ponto da cabeça, da nuca (esquerda) ao topo (direita),
 * e o comprimento do dente é o comprimento do cabelo ali.
 */
export function Comb({ profile, label, teeth = 32, className }: CombProps) {
  return (
    <div
      role="img"
      aria-label={`Perfil de comprimento do ${label}, da nuca ao topo`}
      className={cx('flex gap-[0.9%] border-t-4 border-ouro', className)}
    >
      {Array.from({ length: teeth }, (_, i) => (
        <span
          key={i}
          className="h-full flex-1 origin-top bg-ouro transition-transform duration-500 ease-entre"
          style={{
            transform: `scaleY(${lengthAt(profile, i / (teeth - 1)).toFixed(3)})`,
            transitionDelay: `${i * 5}ms`,
          }}
        />
      ))}
    </div>
  )
}

export function CombAxis({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cx('flex justify-between text-sm text-cinza', className)}>
      <span>Nuca</span>
      <span>Topo</span>
    </div>
  )
}

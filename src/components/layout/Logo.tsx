import { business } from '@/config/business'
import { cx } from '@/lib/cx'

const teeth = [20, 17, 14, 11, 8, 5]

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2 sm:gap-3', className)} translate="no">
      <svg viewBox="0 0 24 22" aria-hidden="true" className="h-6 w-auto fill-ouro">
        <rect width="24" height="3" />
        {teeth.map((h, i) => (
          <rect key={h} x={i * 4.26} width="2.7" height={h} />
        ))}
      </svg>
      <span className="text-lg font-[650] tracking-[-0.02em] whitespace-nowrap [font-stretch:120%]">{business.name}</span>
    </span>
  )
}

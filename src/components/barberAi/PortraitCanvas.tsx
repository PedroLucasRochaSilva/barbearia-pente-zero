import { useEffect, useRef } from 'react'
import { cx } from '@/lib/cx'
import type { Portrait } from '@/lib/faceVision'

export function PortraitCanvas({ portrait, label, className }: { portrait: Portrait; label: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { canvas } = portrait
  useEffect(() => ref.current?.getContext('2d')?.drawImage(canvas, 0, 0), [canvas])
  return (
    <canvas
      ref={ref}
      width={canvas.width}
      height={canvas.height}
      role="img"
      aria-label={label}
      className={cx('block aspect-4/5 w-full bg-grafite', className)}
    />
  )
}

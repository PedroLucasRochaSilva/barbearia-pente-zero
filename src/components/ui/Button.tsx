import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'

type Variant = 'solid' | 'outline' | 'ghost' | 'danger'
type Size = 'md' | 'lg' | 'sm'

const variants: Record<Variant, string> = {
  solid: 'bg-ouro text-preto hover:bg-ouro-claro',
  outline: 'border border-borda text-branco hover:border-branco hover:bg-branco/8',
  ghost: 'text-branco hover:bg-branco/10',
  danger: 'border border-erro/60 text-erro hover:border-erro hover:bg-erro/10',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-11 px-4 text-[0.9375rem]',
  md: 'min-h-12 px-5',
  lg: 'min-h-14 px-7 text-lg',
}

const styles = (variant: Variant, size: Size, className?: string) =>
  cx(
    'inline-flex select-none items-center justify-center gap-2 rounded-fio text-center font-semibold leading-tight',
    'transition-[background-color,border-color,color,transform] duration-150 ease-corte active:scale-[0.97]',
    'disabled:pointer-events-none disabled:opacity-55',
    variants[variant],
    sizes[size],
    className,
  )

interface Look {
  variant?: Variant
  size?: Size
}

interface ButtonProps extends ComponentProps<'button'>, Look {
  /** Mostra o indicador e impede um segundo envio. */
  busy?: boolean
}

export function Button({ variant = 'solid', size = 'md', busy, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button type="button" {...props} disabled={disabled || busy} aria-busy={busy || undefined} className={styles(variant, size, className)}>
      {busy && <Spinner />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'solid', size = 'md', className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link {...props} className={styles(variant, size, className)} />
}

function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-girar rounded-full border-2 border-current border-r-transparent" />
}

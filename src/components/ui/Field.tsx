import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from '@/lib/cx'

const control =
  'w-full rounded-fio border bg-carvao px-4 text-base text-branco transition-colors duration-150 placeholder:text-cinza/70 hover:border-cinza'

interface FieldShell {
  label: string
  hint?: ReactNode
  error?: string | null
}

function Shell({ label, hint, error, id, children }: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="mt-2 text-[0.9375rem] text-erro">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-msg`} className="mt-2 text-[0.9375rem] text-cinza">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

const describe = (id: string, { hint, error }: FieldShell) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${id}-msg` : undefined,
})

export function TextField({ label, hint, error, className, ...props }: FieldShell & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <input
        {...props}
        {...describe(id, { label, hint, error })}
        className={cx(control, 'h-13', error ? 'border-erro' : 'border-borda', className)}
      />
    </Shell>
  )
}

export function TextAreaField({ label, hint, error, className, ...props }: FieldShell & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <textarea
        rows={3}
        {...props}
        {...describe(id, { label, hint, error })}
        className={cx(control, 'block resize-y py-3', error ? 'border-erro' : 'border-borda', className)}
      />
    </Shell>
  )
}

export function SelectField({ label, hint, error, className, children, ...props }: FieldShell & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <select
        {...props}
        {...describe(id, { label, hint, error })}
        className={cx(control, 'h-13', error ? 'border-erro' : 'border-borda', className)}
      >
        {children}
      </select>
    </Shell>
  )
}

/** Caixa de aceite, com a área de toque no texto inteiro. */
export function CheckboxField({ label, hint, ...props }: Omit<FieldShell, 'error' | 'label'> & { label: ReactNode } & Omit<ComponentProps<'input'>, 'type'>) {
  const id = useId()
  return (
    <div>
      <label className="flex min-h-11 items-start gap-3">
        <input
          {...props}
          type="checkbox"
          aria-describedby={hint ? `${id}-msg` : undefined}
          className="mt-0.5 size-6 shrink-0 cursor-pointer accent-ouro"
        />
        <span>{label}</span>
      </label>
      {hint && (
        <p id={`${id}-msg`} className="mt-2 pl-9 text-[0.9375rem] text-cinza">
          {hint}
        </p>
      )}
    </div>
  )
}

interface ChoiceGroupProps<T extends string> {
  legend: string
  name: string
  value: T | null
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

/** Opções exclusivas em linha, com rádios nativos por baixo. */
export function ChoiceGroup<T extends string>({ legend, name, value, options, onChange }: ChoiceGroupProps<T>) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cx(
              'relative inline-flex min-h-11 items-center rounded-fio border px-4 transition-colors duration-150',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ouro-claro',
              value === o.value ? 'border-ouro bg-ouro text-preto' : 'border-borda hover:border-branco',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="absolute inset-0 appearance-none outline-none"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

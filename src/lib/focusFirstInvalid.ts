import type { RefObject } from 'react'

/** Depois que os erros aparecem na tela, leva o foco ao primeiro campo com problema. */
export function focusFirstInvalid(form: RefObject<HTMLFormElement | null>) {
  requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
}

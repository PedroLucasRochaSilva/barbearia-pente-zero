/** Só os dígitos, sem o 55 do país. */
export function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '')
  return digits.length > 11 && digits.startsWith('55') ? digits.slice(2) : digits
}

/** (81) 91234-5678, montado conforme a pessoa digita. */
export function formatPhone(value: string): string {
  const d = phoneDigits(value).slice(0, 11)
  if (d.length === 0) return ''
  if (d.length <= 2) return `(${d}`
  const split = d.length > 10 ? 7 : 6
  if (d.length <= split) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`
}

export function validateName(value: string): string | null {
  const name = value.trim()
  if (!name) return 'Informe seu nome.'
  if (name.length < 2 || !/\p{L}{2,}/u.test(name)) return 'Escreva o nome com pelo menos 2 letras.'
  if (name.length > 80) return 'Use no máximo 80 caracteres.'
  return null
}

export function validatePhone(value: string): string | null {
  const d = phoneDigits(value)
  if (!d) return 'Informe um telefone com DDD.'
  // Celular: DDD + 9 + 8 dígitos. Fixo: DDD + 8 dígitos começando de 2 a 5.
  if (!/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(d)) return 'Confira o telefone: DDD e número, como (81) 91234-5678.'
  return null
}

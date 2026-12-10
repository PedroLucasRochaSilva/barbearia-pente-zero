const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const currencyWhole = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

export const formatMoney = (cents: number) => (cents % 100 === 0 ? currencyWhole : currency).format(cents / 100)

/** Lê "45", "45,5", "45.50" ou "1.200,00". Devolve `null` se não for um preço válido. */
export function parseMoney(value: string): number | null {
  const raw = value.replace(/[R$\s]/g, '')
  const normalized = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(normalized)) return null
  return Math.round(Number(normalized) * 100)
}

/** Faixa que percorre a foto enquanto algo é processado. O pai precisa de `relative overflow-hidden`. */
export function ScanLine() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 animate-varrer border-b-2 border-ouro bg-linear-to-t from-ouro/25 to-transparent to-35% motion-reduce:hidden"
    />
  )
}

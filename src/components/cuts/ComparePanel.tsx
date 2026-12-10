import { useState } from 'react'
import { Link } from 'react-router'
import { Comb, CombAxis } from '@/components/ui/Comb'
import { SelectField } from '@/components/ui/Field'
import { Photo } from '@/components/ui/Photo'
import { cuts, type Cut } from '@/data/cuts'
import { cx } from '@/lib/cx'

interface ComparePanelProps {
  label: string
  cut: Cut
  /** Corte já escolhido do outro lado: não faz sentido comparar um corte com ele mesmo. */
  other: Cut
  onChange: (slug: string) => void
}

export function ComparePanel({ label, cut, other, onChange }: ComparePanelProps) {
  const [index, setIndex] = useState(0)
  const photo = cut.photos[index] ?? cut.photos[0]!

  return (
    <div className="min-w-0">
      <SelectField label={label} value={cut.slug} onChange={(e) => onChange(e.target.value)}>
        {cuts.map((c) => (
          <option key={c.slug} value={c.slug} disabled={c.slug === other.slug}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <Photo
        key={photo.name}
        name={photo.name}
        alt={photo.alt}
        sizes="(min-width: 84rem) 40rem, 50vw"
        className="mt-4 aspect-4/5 w-full opacity-100 transition-opacity duration-300 starting:opacity-0"
      />
      <Comb profile={cut.profile} label={cut.name} teeth={36} className="h-20 md:h-32" />
      <CombAxis className="mt-2" />
      <div role="group" aria-label={`Fotos de referência: ${cut.name}`} className="mt-4 flex gap-2">
        {cut.photos.map((p, i) => (
          <button
            key={p.name}
            type="button"
            aria-label={`Foto ${i + 1} de ${cut.photos.length}`}
            aria-pressed={photo === p}
            onClick={() => setIndex(i)}
            className={cx(
              'w-14 overflow-hidden rounded-fio border-2 transition-[border-color,opacity] md:w-18',
              photo === p ? 'border-ouro' : 'border-transparent opacity-60 hover:opacity-100',
            )}
          >
            <Photo name={p.name} alt="" sizes="72px" className="aspect-4/5 w-full" />
          </button>
        ))}
      </div>
      <Link
        to={`/cortes/${cut.slug}`}
        className="mt-2 inline-flex min-h-11 items-center font-semibold text-ouro underline decoration-transparent underline-offset-4 transition-colors hover:decoration-ouro"
      >
        Ver detalhes<span className="sr-only"> de {cut.name}</span>
      </Link>
    </div>
  )
}

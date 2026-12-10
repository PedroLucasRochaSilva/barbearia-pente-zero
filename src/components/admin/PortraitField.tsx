import { UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { toPortrait } from '@/lib/portrait'
import type { PhotoChange } from '@/services/repository'

interface PortraitFieldProps {
  current: string | null
  change: PhotoChange
  onChange: (change: PhotoChange) => void
}

/** Escolhe, troca ou remove a foto. Nada é enviado antes de salvar o formulário. */
export function PortraitField({ current, change, onChange }: PortraitFieldProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const shown = change === undefined ? current : change && preview

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  async function pick(file: File | undefined) {
    if (!file) return
    try {
      const photo = await toPortrait(file)
      setPreview(URL.createObjectURL(photo))
      setError(null)
      onChange(photo)
    } catch {
      setError('Não foi possível abrir essa imagem. Use uma foto em JPG, PNG ou WebP.')
    }
  }

  return (
    <div role="group" aria-labelledby="foto-rotulo">
      <p id="foto-rotulo" className="mb-2 font-semibold">
        Foto
      </p>
      <div className="flex items-center gap-5">
        {shown ? (
          <img src={shown} alt="Foto escolhida" className="aspect-4/5 w-24 shrink-0 rounded-fio object-cover" />
        ) : (
          <div className="grid aspect-4/5 w-24 shrink-0 place-items-center rounded-fio border border-dashed border-borda text-cinza">
            <UserRound aria-hidden="true" className="size-8" />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <label className="relative inline-flex min-h-11 items-center rounded-fio border border-borda px-4 text-[0.9375rem] font-semibold transition-colors hover:border-branco has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ouro-claro">
            <input
              type="file"
              accept="image/*"
              aria-describedby="foto-msg"
              className="sr-only"
              onChange={(e) => {
                void pick(e.target.files?.[0])
                // Permite escolher o mesmo arquivo outra vez.
                e.target.value = ''
              }}
            />
            {shown ? 'Trocar foto' : 'Escolher foto'}
          </label>
          {shown && (
            <Button variant="ghost" size="sm" onClick={() => onChange(current ? null : undefined)}>
              Remover
            </Button>
          )}
        </div>
      </div>
      <p id="foto-msg" role={error ? 'alert' : undefined} className={`mt-2 text-[0.9375rem] ${error ? 'text-erro' : 'text-cinza'}`}>
        {error ?? 'Aparece no site, cortada em pé pelo centro. Use só com autorização da pessoa.'}
      </p>
    </div>
  )
}

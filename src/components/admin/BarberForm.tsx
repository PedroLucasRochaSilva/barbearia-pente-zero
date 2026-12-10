import { useRef, useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { WEEKDAYS } from '@/domain/hours'
import type { Barber, OpeningHours, Weekday } from '@/domain/types'
import { focusFirstInvalid } from '@/lib/focusFirstInvalid'
import type { PhotoChange } from '@/services/repository'
import { PortraitField } from './PortraitField'

interface BarberFormProps {
  barber: Barber | null
  hours: OpeningHours[]
  saving: boolean
  onSave: (barber: Barber, photo: PhotoChange) => void
  onCancel: () => void
}

export function BarberForm({ barber, hours, saving, onSave, onCancel }: BarberFormProps) {
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<{ name?: string; days?: string }>({})
  const [photo, setPhoto] = useState<PhotoChange>(undefined)
  const openDays = hours.filter((h) => h.open !== null).map((h) => h.weekday)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('nome')).trim()
    const workDays = data.getAll('dias').map((d) => Number(d) as Weekday)
    const found = {
      name: name.length < 2 ? 'Dê um nome com pelo menos 2 letras.' : undefined,
      days: workDays.length === 0 ? 'Marque pelo menos um dia. Para tirar da agenda, use Desativar na lista.' : undefined,
    }
    setErrors(found)
    if (found.name || found.days) {
      focusFirstInvalid(form)
      return
    }
    onSave(
      {
        id: barber?.id ?? crypto.randomUUID(),
        name,
        specialty: String(data.get('especialidade')).trim(),
        bio: String(data.get('apresentacao')).replace(/\s+/g, ' ').trim(),
        photoUrl: barber?.photoUrl ?? null,
        workDays,
        active: barber?.active ?? true,
      },
      photo,
    )
  }

  return (
    <form ref={form} onSubmit={handleSubmit} noValidate className="space-y-5">
      <TextField label="Nome" name="nome" defaultValue={barber?.name} maxLength={80} autoComplete="off" error={errors.name} />
      <TextField label="Especialidade" name="especialidade" defaultValue={barber?.specialty} maxLength={120} autoComplete="off" hint="Ajuda o cliente a escolher. Exemplo: degradês e freestyle." />
      <TextAreaField label="Apresentação" name="apresentacao" defaultValue={barber?.bio} maxLength={240} hint="Uma ou duas frases, mostradas na seção Equipe do site." />
      <PortraitField current={barber?.photoUrl ?? null} change={photo} onChange={setPhoto} />
      <fieldset aria-describedby={errors.days ? 'dias-erro' : undefined}>
        <legend className="mb-2 font-semibold">Dias de trabalho</legend>
        <div className="flex flex-wrap gap-2">
          {openDays.map((day) => (
            <label
              key={day}
              className="relative inline-flex min-h-11 items-center rounded-fio border border-borda px-4 transition-colors hover:border-branco has-checked:border-ouro has-checked:bg-ouro has-checked:text-preto has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ouro-claro"
            >
              <input
                type="checkbox"
                name="dias"
                value={day}
                defaultChecked={barber ? barber.workDays.includes(day) : true}
                aria-invalid={errors.days ? true : undefined}
                className="absolute inset-0 appearance-none outline-none"
              />
              {WEEKDAYS[day]}
            </label>
          ))}
        </div>
        {errors.days && (
          <p id="dias-erro" className="mt-2 text-[0.9375rem] text-erro">
            {errors.days}
          </p>
        )}
      </fieldset>
      <div className="flex flex-wrap justify-end gap-3 pt-3">
        <Button variant="ghost" onClick={onCancel}>
          Voltar
        </Button>
        <Button type="submit" busy={saving}>
          Salvar barbeiro
        </Button>
      </div>
    </form>
  )
}

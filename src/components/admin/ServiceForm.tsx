import { useRef, useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { parseMoney } from '@/domain/money'
import { formatDuration } from '@/domain/time'
import type { Service } from '@/domain/types'
import { focusFirstInvalid } from '@/lib/focusFirstInvalid'

const durations = [15, 30, 45, 60, 75, 90, 105, 120, 150, 180, 240]

interface ServiceFormProps {
  /** Ausente ao cadastrar um serviço novo. */
  service: Service | null
  saving: boolean
  onSave: (service: Service) => void
  onCancel: () => void
}

export function ServiceForm({ service, saving, onSave, onCancel }: ServiceFormProps) {
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({})
  const options = service && !durations.includes(service.durationMin) ? [service.durationMin, ...durations] : durations

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('nome')).trim()
    const priceCents = parseMoney(String(data.get('preco')))
    const found = {
      name: name.length < 2 ? 'Dê um nome com pelo menos 2 letras.' : undefined,
      price: priceCents === null ? 'Escreva o preço em reais, como 45 ou 45,50.' : undefined,
    }
    setErrors(found)
    if (found.name || priceCents === null) {
      focusFirstInvalid(form)
      return
    }
    onSave({
      id: service?.id ?? crypto.randomUUID(),
      name,
      description: String(data.get('descricao')).trim(),
      priceCents,
      durationMin: Number(data.get('duracao')),
      active: service?.active ?? true,
    })
  }

  return (
    <form ref={form} onSubmit={handleSubmit} noValidate className="space-y-5">
      <TextField label="Nome" name="nome" defaultValue={service?.name} maxLength={80} autoComplete="off" error={errors.name} />
      <TextField label="Descrição" name="descricao" defaultValue={service?.description} maxLength={200} autoComplete="off" hint="Uma frase, mostrada na página de preços." />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Preço (R$)"
          name="preco"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={service ? (service.priceCents / 100).toFixed(2).replace('.', ',') : ''}
          error={errors.price}
        />
        <SelectField label="Duração" name="duracao" defaultValue={service?.durationMin ?? 45}>
          {options.map((d) => (
            <option key={d} value={d}>
              {formatDuration(d)}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="flex flex-wrap justify-end gap-3 pt-3">
        <Button variant="ghost" onClick={onCancel}>
          Voltar
        </Button>
        <Button type="submit" busy={saving}>
          Salvar serviço
        </Button>
      </div>
    </form>
  )
}

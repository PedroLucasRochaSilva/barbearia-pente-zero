import { useRef, useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { formatPhone, validateName, validatePhone } from '@/domain/validation'
import { useShopData } from '@/hooks/shopData'
import { getRepository } from '@/services'
import { SlotTakenError, UserFacingError } from '@/services/repository'
import type { Booking } from './useBooking'

interface DetailsStepProps {
  booking: Booking
  client: { name: string; phone: string }
  onClientChange: (client: { name: string; phone: string }) => void
}

export function DetailsStep({ booking, client, onClientChange }: DetailsStepProps) {
  const { refresh } = useShopData()
  const navigate = useNavigate()
  const form = useRef<HTMLFormElement>(null)
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  const errors = submitted
    ? { name: validateName(client.name), phone: validatePhone(client.phone) }
    : { name: null, phone: null }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFailure(null)
    const invalid = validateName(client.name) ? 'nome' : validatePhone(client.phone) ? 'telefone' : null
    if (invalid) {
      form.current?.querySelector<HTMLInputElement>(`[name="${invalid}"]`)?.focus()
      return
    }
    const { service, assigned, date, slot, cut } = booking
    if (!service || !assigned || !date || !slot) return

    setSending(true)
    try {
      const repo = await getRepository()
      const appointment = await repo.book({
        serviceId: service.id,
        barberId: assigned.id,
        date,
        start: slot.start,
        cutSlug: cut?.slug ?? null,
        clientName: client.name,
        clientPhone: client.phone,
      })
      await navigate('/agendar/confirmado', { state: { appointment }, replace: true })
      refresh()
    } catch (error) {
      setSending(false)
      if (error instanceof SlotTakenError) {
        // Com a agenda atualizada, useBooking percebe que o horário saiu e volta para a escolha, com aviso.
        refresh()
      } else {
        setFailure(
          error instanceof UserFacingError
            ? error.message
            : 'O agendamento não foi enviado. Confira sua conexão e tente de novo.',
        )
      }
    }
  }

  return (
    <form ref={form} onSubmit={handleSubmit} noValidate className="max-w-xl space-y-6">
      <TextField
        label="Nome"
        name="nome"
        autoComplete="name"
        maxLength={80}
        value={client.name}
        onChange={(e) => onClientChange({ ...client, name: e.target.value })}
        error={errors.name}
      />
      <TextField
        label="Telefone com DDD"
        name="telefone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="(81) 91234-5678"
        value={client.phone}
        onChange={(e) => onClientChange({ ...client, phone: formatPhone(e.target.value) })}
        error={errors.phone}
        hint="Só para a barbearia falar com você sobre este horário."
      />
      {failure && <Notice tone="error">{failure}</Notice>}
      <Button type="submit" size="lg" busy={sending} className="w-full sm:w-auto">
        {sending ? 'Agendando…' : 'Confirmar agendamento'}
      </Button>
    </form>
  )
}

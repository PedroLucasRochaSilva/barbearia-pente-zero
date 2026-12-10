import { Notice } from '@/components/ui/Feedback'
import { isDemoData } from '@/services'

export function DemoNotice() {
  if (!isDemoData) return null
  return (
    <Notice>
      Modo demonstração: o agendamento fica salvo só neste navegador e não chega a nenhuma barbearia.
    </Notice>
  )
}

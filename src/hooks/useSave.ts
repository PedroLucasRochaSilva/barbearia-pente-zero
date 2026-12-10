import { useCallback, useState } from 'react'
import { useToast } from '@/components/ui/toastContext'
import { getRepository } from '@/services'
import { SlotTakenError, UserFacingError, type Repository } from '@/services/repository'
import { useShopData } from './shopData'

/** Grava pelo painel: mostra o resultado, recarrega os dados e devolve se deu certo. */
export function useSave() {
  const { refresh } = useShopData()
  const toast = useToast()
  const [saving, setSaving] = useState(false)

  const save = useCallback(
    async (task: (repo: Repository) => Promise<void>, success: string): Promise<boolean> => {
      setSaving(true)
      try {
        await task(await getRepository())
        toast.success(success)
        refresh()
        return true
      } catch (error) {
        if (error instanceof SlotTakenError) toast.error('Outro agendamento já ocupa esse horário.')
        else toast.error(error instanceof UserFacingError ? error.message : 'Não foi possível salvar. Tente de novo.')
        return false
      } finally {
        setSaving(false)
      }
    },
    [refresh, toast],
  )
  return { save, saving }
}

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { useSave } from '@/hooks/useSave'
import { isDemoData, isLocal } from '@/services'
import { bookExamples } from '@/services/demoExamples'
import { UserFacingError } from '@/services/repository'

/** Só no modo demonstração: preenche a agenda para ver o painel em uso, ou apaga tudo. */
export function DemoTools() {
  const { save, saving } = useSave()
  const [confirming, setConfirming] = useState(false)
  if (!isDemoData) return null

  async function reset() {
    const done = await save(async (repo) => {
      if (!isLocal(repo)) throw new UserFacingError('Disponível só no modo demonstração.')
      await repo.reset()
    }, 'Dados apagados. O catálogo inicial voltou.')
    if (done) setConfirming(false)
  }

  return (
    <section aria-labelledby="demonstracao" className="mt-16 border-t border-linha pt-8">
      <h2 id="demonstracao" className="titulo-3">
        Modo demonstração
      </h2>
      <p className="mt-2 mb-5 max-w-prose text-cinza">
        Os dados ficam só neste navegador. Você pode criar agendamentos de exemplo para ver o painel em uso.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="sm" busy={saving} onClick={() => void save(bookExamples, 'Agendamentos de exemplo criados.')}>
          Criar agendamentos de exemplo
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
          Apagar tudo
        </Button>
      </div>
      {confirming && (
        <Dialog title="Apagar os dados deste navegador?" onClose={() => setConfirming(false)}>
          <p className="text-cinza">
            Os agendamentos e as mudanças em serviços e barbeiros serão apagados. Não dá para desfazer.
          </p>
          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Manter dados
            </Button>
            <Button variant="danger" busy={saving} onClick={() => void reset()}>
              Apagar tudo
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  )
}

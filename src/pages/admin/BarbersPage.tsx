import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { BarberForm } from '@/components/admin/BarberForm'
import { CatalogRow } from '@/components/admin/CatalogRow'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { LoadError, Loading, Notice, Skeleton } from '@/components/ui/Feedback'
import { adminSeo } from '@/config/seo'
import { WEEKDAYS } from '@/domain/hours'
import type { Barber } from '@/domain/types'
import { useShopData } from '@/hooks/shopData'
import { useSave } from '@/hooks/useSave'
import { useSeo } from '@/hooks/useSeo'
import type { PhotoChange } from '@/services/repository'

const daysText = (b: Barber) => [...b.workDays].sort((x, y) => x - y).map((d) => WEEKDAYS[d].toLowerCase()).join(', ')

export function Component() {
  useSeo(adminSeo('Barbeiros'))
  const { catalog, failed, reload } = useShopData()
  const { save, saving } = useSave()
  const [editing, setEditing] = useState<Barber | 'new' | null>(null)
  const close = () => setEditing(null)

  async function handleSave(barber: Barber, photo: PhotoChange) {
    if (await save((repo) => repo.saveBarber(barber, photo), `${barber.name} salvo. A agenda já usa a mudança.`)) close()
  }

  return (
    <>
      <AdminHeader title="Barbeiros">
        <Button size="sm" onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" className="size-5" />
          Cadastrar barbeiro
        </Button>
      </AdminHeader>
      {failed ? (
        <LoadError what="os barbeiros" onRetry={reload} />
      ) : !catalog ? (
        <Loading label="Carregando barbeiros…">
          <Skeleton className="h-60" />
        </Loading>
      ) : (
        <>
          <ul className="mb-6 border-t border-linha">
            {catalog.barbers.map((b) => (
              <CatalogRow
                key={b.id}
                name={b.name}
                detail={`${b.specialty ? `${b.specialty}. ` : ''}Atende ${daysText(b)}.`}
                active={b.active}
                saving={saving}
                onEdit={() => setEditing(b)}
                onToggle={() =>
                  void save(
                    (repo) => repo.saveBarber({ ...b, active: !b.active }),
                    b.active ? `${b.name} não recebe novos horários.` : `${b.name} voltou a receber horários.`,
                  )
                }
              />
            ))}
          </ul>
          <Notice>Desativar ou mudar os dias de um barbeiro não cancela o que já está marcado. Confira a agenda antes.</Notice>
        </>
      )}
      {editing && catalog && (
        <Dialog title={editing === 'new' ? 'Cadastrar barbeiro' : 'Editar barbeiro'} onClose={close}>
          <BarberForm barber={editing === 'new' ? null : editing} hours={catalog.hours} saving={saving} onSave={(b, photo) => void handleSave(b, photo)} onCancel={close} />
        </Dialog>
      )}
    </>
  )
}

import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { CatalogRow } from '@/components/admin/CatalogRow'
import { ServiceForm } from '@/components/admin/ServiceForm'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { LoadError, Loading, Skeleton } from '@/components/ui/Feedback'
import { adminSeo } from '@/config/seo'
import { formatMoney } from '@/domain/money'
import { formatDuration } from '@/domain/time'
import type { Service } from '@/domain/types'
import { useShopData } from '@/hooks/shopData'
import { useSave } from '@/hooks/useSave'
import { useSeo } from '@/hooks/useSeo'

export function Component() {
  useSeo(adminSeo('Serviços'))
  const { catalog, failed, reload } = useShopData()
  const { save, saving } = useSave()
  const [editing, setEditing] = useState<Service | 'new' | null>(null)
  const close = () => setEditing(null)

  async function handleSave(service: Service) {
    if (await save((repo) => repo.saveService(service), `${service.name} salvo. O site já mostra a mudança.`)) close()
  }

  return (
    <>
      <AdminHeader title="Serviços e preços">
        <Button size="sm" onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" className="size-5" />
          Cadastrar serviço
        </Button>
      </AdminHeader>
      {failed ? (
        <LoadError what="os serviços" onRetry={reload} />
      ) : !catalog ? (
        <Loading label="Carregando serviços…">
          <Skeleton className="h-80" />
        </Loading>
      ) : (
        <ul className="border-t border-linha">
          {catalog.services.map((s) => (
            <CatalogRow
              key={s.id}
              name={s.name}
              detail={`${formatDuration(s.durationMin)}. ${s.description}`}
              aside={<span className="text-xl font-semibold text-ouro tabular-nums">{formatMoney(s.priceCents)}</span>}
              active={s.active}
              saving={saving}
              onEdit={() => setEditing(s)}
              onToggle={() =>
                void save(
                  (repo) => repo.saveService({ ...s, active: !s.active }),
                  s.active ? `${s.name} saiu do site.` : `${s.name} voltou ao site.`,
                )
              }
            />
          ))}
        </ul>
      )}
      {editing && (
        <Dialog title={editing === 'new' ? 'Cadastrar serviço' : 'Editar serviço'} onClose={close}>
          <ServiceForm service={editing === 'new' ? null : editing} saving={saving} onSave={(s) => void handleSave(s)} onCancel={close} />
        </Dialog>
      )}
    </>
  )
}

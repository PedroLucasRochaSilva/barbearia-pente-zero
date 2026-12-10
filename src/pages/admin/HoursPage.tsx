import { useState, type SubmitEvent } from 'react'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Button } from '@/components/ui/Button'
import { LoadError, Loading, Notice, Skeleton } from '@/components/ui/Feedback'
import { adminSeo } from '@/config/seo'
import { WEEKDAYS } from '@/domain/hours'
import { formatTime } from '@/domain/time'
import type { OpeningHours, Weekday } from '@/domain/types'
import { useShopData } from '@/hooks/shopData'
import { useSave } from '@/hooks/useSave'
import { useSeo } from '@/hooks/useSeo'
import { cx } from '@/lib/cx'

/** Segunda a domingo, como a barbearia pensa a semana. */
const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0]

interface Row {
  weekday: Weekday
  open: boolean
  from: string
  to: string
}

const toRow = (h: OpeningHours): Row => ({
  weekday: h.weekday,
  open: h.open !== null && h.close !== null,
  from: formatTime(h.open ?? 9 * 60),
  to: formatTime(h.close ?? 18 * 60),
})

const toMinutes = (value: string) => {
  const [h = '0', m = '0'] = value.split(':')
  return Number(h) * 60 + Number(m)
}

const field =
  'h-12 rounded-fio border border-borda bg-carvao px-3 text-base text-branco transition-colors hover:border-cinza disabled:opacity-40'

function problem(row: Row): string | null {
  if (!row.open) return null
  if (!row.from || !row.to) return 'Informe a abertura e o fechamento.'
  return toMinutes(row.from) < toMinutes(row.to) ? null : 'O fechamento precisa ser depois da abertura.'
}

export function Component() {
  useSeo(adminSeo('Horários'))
  const { catalog, failed, reload } = useShopData()
  return (
    <>
      <AdminHeader title="Horários" />
      {failed ? (
        <LoadError what="os horários" onRetry={reload} />
      ) : !catalog ? (
        <Loading label="Carregando horários…">
          <Skeleton className="h-96" />
        </Loading>
      ) : (
        <HoursForm key={JSON.stringify(catalog.hours)} hours={catalog.hours} />
      )}
    </>
  )
}

function HoursForm({ hours }: { hours: OpeningHours[] }) {
  const { save, saving } = useSave()
  const [rows, setRows] = useState<Row[]>(() => ORDER.map((d) => toRow(hours.find((h) => h.weekday === d) ?? { weekday: d, open: null, close: null })))
  const [tried, setTried] = useState(false)

  const change = (weekday: Weekday, patch: Partial<Row>) =>
    setRows((all) => all.map((r) => (r.weekday === weekday ? { ...r, ...patch } : r)))

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setTried(true)
    if (rows.some(problem)) return
    const result: OpeningHours[] = rows.map((r) => ({
      weekday: r.weekday,
      open: r.open ? toMinutes(r.from) : null,
      close: r.open ? toMinutes(r.to) : null,
    }))
    await save((repo) => repo.saveHours(result), 'Horário de funcionamento salvo. A agenda já usa a mudança.')
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      <ul className="mb-6 border-t border-linha">
        {rows.map((r) => {
          const error = tried ? problem(r) : null
          const name = WEEKDAYS[r.weekday]
          return (
            <li key={r.weekday} className="border-b border-linha py-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <label className="flex min-h-11 w-44 items-center gap-3 font-semibold">
                  <input
                    type="checkbox"
                    checked={r.open}
                    onChange={(e) => change(r.weekday, { open: e.target.checked })}
                    className="size-5 accent-ouro"
                  />
                  {name}
                </label>
                {r.open ? (
                  <div className="flex items-center gap-3">
                    <label>
                      <span className="sr-only">{name}: abre às</span>
                      <input
                        type="time"
                        value={r.from}
                        onChange={(e) => change(r.weekday, { from: e.target.value })}
                        aria-invalid={error ? true : undefined}
                        className={cx(field, error && 'border-erro')}
                      />
                    </label>
                    <span aria-hidden="true" className="text-cinza">
                      às
                    </span>
                    <label>
                      <span className="sr-only">{name}: fecha às</span>
                      <input
                        type="time"
                        value={r.to}
                        onChange={(e) => change(r.weekday, { to: e.target.value })}
                        aria-invalid={error ? true : undefined}
                        className={cx(field, error && 'border-erro')}
                      />
                    </label>
                  </div>
                ) : (
                  <span className="text-cinza">Fechado</span>
                )}
              </div>
              {error && <p className="mt-2 text-[0.9375rem] text-erro">{error}</p>}
            </li>
          )
        })}
      </ul>
      <Button type="submit" busy={saving}>
        Salvar horários
      </Button>
      <div className="mt-6">
        <Notice>
          Mudar o horário não cancela o que já está marcado. Confira a agenda dos dias afetados. Os horários livres do site
          seguem o novo horário assim que você salvar.
        </Notice>
      </div>
    </form>
  )
}

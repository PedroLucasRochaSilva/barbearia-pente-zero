import { useState } from 'react'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { Empty, LoadError, Loading, Skeleton } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { adminSeo } from '@/config/seo'
import { clientsFrom, type Client } from '@/domain/clients'
import { formatMoney } from '@/domain/money'
import { formatDateShort } from '@/domain/time'
import { formatPhone } from '@/domain/validation'
import { useAppointments } from '@/hooks/useAppointments'
import { useSeo } from '@/hooks/useSeo'

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function matches(client: Client, query: string) {
  const digits = query.replace(/\D/g, '')
  return plain(client.name).includes(plain(query.trim())) || (digits !== '' && client.phone.includes(digits))
}

export function Component() {
  useSeo(adminSeo('Clientes'))
  const { data, failed, reload } = useAppointments()
  const [query, setQuery] = useState('')

  if (failed) return <LoadError what="os clientes" onRetry={reload} />
  const clients = data && clientsFrom(data)
  const visible = clients?.filter((c) => matches(c, query))

  return (
    <>
      <AdminHeader title="Clientes" />
      {!clients || !visible ? (
        <Loading label="Carregando clientes…">
          <Skeleton className="h-60" />
        </Loading>
      ) : clients.length === 0 ? (
        <Empty title="Nenhum cliente ainda">Quem agenda pelo site aparece aqui, identificado pelo telefone.</Empty>
      ) : (
        <>
          <div className="mb-8 max-w-md">
            <TextField label="Buscar por nome ou telefone" type="search" name="busca" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <p role="status" className="mb-4 text-cinza">
            {visible.length} de {clients.length} {clients.length === 1 ? 'cliente' : 'clientes'}
          </p>
          {visible.length > 0 ? (
            <ClientTable clients={visible} />
          ) : (
            <Empty title="Ninguém com esse nome ou telefone">Confira a grafia ou busque só por uma parte.</Empty>
          )}
        </>
      )}
    </>
  )
}

function ClientTable({ clients }: { clients: Client[] }) {
  return (
    <table className="w-full text-left max-md:block">
      <thead className="text-cinza max-md:sr-only">
        <tr className="border-b border-borda *:pb-3 *:font-normal">
          <th scope="col">Cliente</th>
          <th scope="col">Telefone</th>
          <th scope="col">Último horário</th>
          <th scope="col" className="text-right">Agendamentos</th>
          <th scope="col" className="text-right">Total</th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {clients.map((c) => (
          <tr key={c.phone} className="border-b border-linha tabular-nums max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:py-4 md:*:py-4">
            <th scope="row" className="titulo-3 pr-4 break-words max-md:col-span-2">
              {c.name}
            </th>
            <td>
              <a href={`tel:+55${c.phone}`} className="inline-flex min-h-11 items-center whitespace-nowrap underline decoration-borda underline-offset-4 hover:decoration-ouro">
                {formatPhone(c.phone)}
              </a>
            </td>
            <td className="text-cinza max-md:self-center max-md:text-right">{formatDateShort(c.last.date)}</td>
            <td className="md:text-right">
              {c.visits}
              <span className="md:hidden"> {c.visits === 1 ? 'agendamento' : 'agendamentos'}</span>
              {c.cancelled > 0 && <span className="text-cinza"> (+{c.cancelled} {c.cancelled === 1 ? 'cancelado' : 'cancelados'})</span>}
            </td>
            <td className="text-right text-ouro">{formatMoney(c.totalCents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

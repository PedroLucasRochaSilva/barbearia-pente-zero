import { openingHours } from '@/config/business'
import { groupHours } from '@/domain/hours'
import { useShopData } from '@/hooks/shopData'

export function HoursList() {
  const { catalog } = useShopData()
  return (
    <dl className="max-w-sm space-y-2 tabular-nums">
      {groupHours(catalog?.hours ?? openingHours).map((g) => (
        <div key={g.days} className="flex justify-between gap-6">
          <dt>{g.days}</dt>
          <dd className="text-branco">{g.time}</dd>
        </div>
      ))}
    </dl>
  )
}

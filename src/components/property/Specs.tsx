import { BedDouble, Bath, Ruler } from 'lucide-react'
import { formatArea, mainArea } from '@/lib/format'
import type { Property } from '@/types/property'

type Props = { property: Property; className?: string }

/** Superficie, dormitorios y baños. Los terrenos y locales muestran sólo lo que tienen. */
export function Specs({ property: p, className = '' }: Props) {
  const items = [
    { icon: Ruler, label: p.coveredArea > 0 ? 'cubiertos' : 'totales', value: formatArea(mainArea(p)), sr: `Superficie ${p.coveredArea > 0 ? 'cubierta' : 'total'}` },
    p.bedrooms > 0 && { icon: BedDouble, label: p.bedrooms === 1 ? 'dorm.' : 'dorm.', value: String(p.bedrooms), sr: 'Dormitorios' },
    p.bathrooms > 0 && { icon: Bath, label: p.bathrooms === 1 ? 'baño' : 'baños', value: String(p.bathrooms), sr: 'Baños' },
  ].filter(Boolean) as { icon: typeof Ruler; label: string; value: string; sr: string }[]

  return (
    <dl className={`flex flex-wrap items-center gap-x-5 gap-y-1 text-small text-ink/80 tabular ${className}`}>
      {items.map(({ icon: Icon, label, value, sr }) => (
        <div key={sr} className="flex items-center gap-1.5">
          <dt className="sr-only">{sr}</dt>
          <Icon aria-hidden="true" strokeWidth={1.4} className="size-4 text-olive-ink" />
          <dd>
            {value} <span className="text-ink/70">{label}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

import { useId, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Search } from 'lucide-react'
import { locations } from '@/data/locations'
import { TYPES, serializeFilters } from '@/lib/filters'
import { plural, typeLabel } from '@/lib/format'
import { propertyService } from '@/services/propertyService'
import type { LocationSlug, Operation, PropertyType } from '@/types/property'
import { Arrow } from '@/components/ui/Button'

/**
 * Buscador principal. Muestra en vivo cuántas propiedades coinciden y
 * redirige al catálogo con los mismos filtros en la URL.
 */
export function HeroSearch() {
  const navigate = useNavigate()
  const id = useId()
  const [operation, setOperation] = useState<Operation>('venta')
  const [type, setType] = useState<PropertyType | ''>('')
  const [location, setLocation] = useState<LocationSlug | ''>('')

  const count = useMemo(
    () => propertyService.search({ operation, type: type || undefined, location: location || undefined, sort: 'recientes' }).length,
    [operation, type, location],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const params = serializeFilters({ operation, type: type || undefined, location: location || undefined, sort: 'recientes' })
    navigate(`/propiedades?${params.toString()}`)
  }

  return (
    <form onSubmit={onSubmit} role="search" aria-label="Buscar propiedades" className="w-full">
      <fieldset>
        <legend className="sr-only">Operación</legend>
        <div className="relative inline-grid grid-cols-2 bg-ivory-deep p-1">
          {(
            [
              ['venta', 'Comprar'],
              ['alquiler', 'Alquilar'],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="relative z-10 cursor-pointer">
              <input
                type="radio"
                name={`${id}-op`}
                value={value}
                checked={operation === value}
                onChange={() => setOperation(value)}
                className="peer sr-only"
              />
              <span className="block min-w-28 px-5 py-2.5 text-center text-small font-semibold text-forest transition-[background-color,color,transform] duration-200 hover:bg-sand-soft active:scale-[0.97] peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-type`} className="text-small text-olive-ink">
            Tipo de propiedad
          </label>
          <select id={`${id}-type`} className="field" value={type} onChange={(e) => setType(e.target.value as PropertyType | '')}>
            <option value="">Todos los tipos</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {typeLabel[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-loc`} className="text-small text-olive-ink">
            Ubicación
          </label>
          <select id={`${id}-loc`} className="field" value={location} onChange={(e) => setLocation(e.target.value as LocationSlug | '')}>
            <option value="">Todas las ubicaciones</option>
            {locations.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          className="group/btn inline-flex min-h-14 flex-1 items-center justify-between gap-4 bg-forest px-6 text-small font-semibold text-ivory transition-[background-color,transform] duration-300 hover:bg-ink active:scale-[0.98] sm:flex-none sm:min-w-64"
        >
          <span className="flex items-center gap-3">
            <Search aria-hidden="true" strokeWidth={1.6} className="size-4" />
            Buscar propiedades
          </span>
          <Arrow />
        </button>
        <p aria-live="polite" className="text-small text-ink/80 tabular">
          {count === 0 ? 'Sin coincidencias por ahora' : `${plural(count, 'propiedad disponible', 'propiedades disponibles')}`}
        </p>
      </div>
    </form>
  )
}

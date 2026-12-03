import { useEffect, useId, useState } from 'react'
import { Segmented } from '@/components/ui/Segmented'
import { locations } from '@/data/locations'
import { TYPES } from '@/lib/filters'
import { typeLabel } from '@/lib/format'
import type { Currency, LocationSlug, Operation, PropertyFilters, PropertyType } from '@/types/property'

interface Props {
  filters: PropertyFilters
  update: (patch: Partial<PropertyFilters>) => void
}

const AREAS = [0, 50, 100, 200, 400, 1000]

function PriceInput({ label, value, onCommit, disabled, id }: { label: string; value?: number; onCommit: (v?: number) => void; disabled: boolean; id: string }) {
  const [draft, setDraft] = useState(value?.toString() ?? '')
  useEffect(() => setDraft(value?.toString() ?? ''), [value])
  const commit = () => {
    const clean = draft.replace(/[^\d]/g, '')
    const next = clean ? Number(clean) : undefined
    if (next !== value) onCommit(next)
  }
  return (
    <div>
      <label htmlFor={id} className="text-small text-olive-ink">
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        className="field tabular disabled:cursor-not-allowed disabled:opacity-50"
        placeholder={disabled ? '—' : 'Sin límite'}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
        }}
      />
    </div>
  )
}

export function FilterPanel({ filters, update }: Props) {
  const id = useId()
  const priceInvalid = filters.minPrice !== undefined && filters.maxPrice !== undefined && filters.minPrice > filters.maxPrice

  return (
    <div className="flex flex-col gap-7">
      <Segmented<Operation | 'todas'>
        legend="Operación"
        value={filters.operation ?? 'todas'}
        onChange={(v) => update({ operation: v === 'todas' ? undefined : v })}
        options={[
          { value: 'todas', label: 'Todas' },
          { value: 'venta', label: 'Venta' },
          { value: 'alquiler', label: 'Alquiler' },
        ]}
      />

      <div>
        <label htmlFor={`${id}-tipo`} className="text-small text-olive-ink">
          Tipo de propiedad
        </label>
        <select id={`${id}-tipo`} className="field" value={filters.type ?? ''} onChange={(e) => update({ type: (e.target.value || undefined) as PropertyType | undefined })}>
          <option value="">Todos los tipos</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {typeLabel[t]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${id}-ubic`} className="text-small text-olive-ink">
          Ubicación
        </label>
        <select
          id={`${id}-ubic`}
          className="field"
          value={filters.location ?? ''}
          onChange={(e) => update({ location: (e.target.value || undefined) as LocationSlug | undefined })}
        >
          <option value="">Todas las ubicaciones</option>
          {locations.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Segmented<Currency | 'cualquiera'>
          legend="Precio en"
          value={filters.currency ?? 'cualquiera'}
          onChange={(v) => update({ currency: v === 'cualquiera' ? undefined : v })}
          options={[
            { value: 'cualquiera', label: 'Cualquier moneda' },
            { value: 'USD', label: 'USD' },
            { value: 'ARS', label: 'ARS' },
          ]}
        />
        <div className="mt-3 grid grid-cols-2 gap-4">
          <PriceInput
            id={`${id}-min`}
            label={`Mínimo${filters.currency ? ` (${filters.currency})` : ''}`}
            value={filters.minPrice}
            disabled={!filters.currency}
            onCommit={(v) => update({ minPrice: v })}
          />
          <PriceInput
            id={`${id}-max`}
            label={`Máximo${filters.currency ? ` (${filters.currency})` : ''}`}
            value={filters.maxPrice}
            disabled={!filters.currency}
            onCommit={(v) => update({ maxPrice: v })}
          />
        </div>
        <p className="mt-2 text-small text-ink/75" aria-live="polite">
          {!filters.currency
            ? 'Elegí una moneda para filtrar por precio: no comparamos dólares con pesos.'
            : priceInvalid
              ? 'El mínimo es mayor que el máximo: no hay propiedades en ese rango.'
              : filters.currency === 'ARS'
                ? 'Los alquileres en pesos se expresan por mes.'
                : 'Incluye ventas y alquileres publicados en dólares.'}
        </p>
      </div>

      <Segmented<string>
        legend="Dormitorios"
        value={String(filters.bedrooms ?? 0)}
        onChange={(v) => update({ bedrooms: Number(v) || undefined })}
        options={[
          { value: '0', label: 'Todos' },
          { value: '1', label: '1+' },
          { value: '2', label: '2+' },
          { value: '3', label: '3+' },
          { value: '4', label: '4+' },
        ]}
      />

      <Segmented<string>
        legend="Baños"
        value={String(filters.bathrooms ?? 0)}
        onChange={(v) => update({ bathrooms: Number(v) || undefined })}
        options={[
          { value: '0', label: 'Todos' },
          { value: '1', label: '1+' },
          { value: '2', label: '2+' },
          { value: '3', label: '3+' },
        ]}
      />

      <div>
        <label htmlFor={`${id}-sup`} className="text-small text-olive-ink">
          Superficie mínima
        </label>
        <select id={`${id}-sup`} className="field tabular" value={filters.minArea ?? 0} onChange={(e) => update({ minArea: Number(e.target.value) || undefined })}>
          {AREAS.map((a) => (
            <option key={a} value={a}>
              {a === 0 ? 'Cualquiera' : `Desde ${a.toLocaleString('es-AR')} m²`}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

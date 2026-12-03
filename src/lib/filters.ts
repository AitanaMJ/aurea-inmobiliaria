import type {
  Currency,
  LocationSlug,
  Operation,
  Property,
  PropertyFilters,
  PropertyType,
  SortOption,
} from '@/types/property'
import { isLocationSlug } from '@/data/locations'

export const OPERATIONS: Operation[] = ['venta', 'alquiler']
export const TYPES: PropertyType[] = ['casa', 'departamento', 'duplex', 'terreno', 'local']
export const CURRENCIES: Currency[] = ['USD', 'ARS']
export const SORTS: { value: SortOption; label: string }[] = [
  { value: 'recientes', label: 'Más recientes' },
  { value: 'menor-precio', label: 'Menor precio' },
  { value: 'mayor-precio', label: 'Mayor precio' },
]

export const DEFAULT_FILTERS: PropertyFilters = { sort: 'recientes' }

const oneOf = <T extends string>(list: readonly T[], v: string | null): T | undefined =>
  v !== null && (list as readonly string[]).includes(v) ? (v as T) : undefined

const positiveInt = (v: string | null): number | undefined => {
  if (v === null || v.trim() === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined
}

/** Lee los filtros desde la URL, descartando valores inválidos. */
export function parseFilters(params: URLSearchParams): PropertyFilters {
  const location = params.get('ubicacion')
  const filters: PropertyFilters = {
    operation: oneOf(OPERATIONS, params.get('operacion')),
    type: oneOf(TYPES, params.get('tipo')),
    location: isLocationSlug(location) ? (location as LocationSlug) : undefined,
    currency: oneOf(CURRENCIES, params.get('moneda')),
    minPrice: positiveInt(params.get('precioMin')),
    maxPrice: positiveInt(params.get('precioMax')),
    bedrooms: positiveInt(params.get('dormitorios')),
    bathrooms: positiveInt(params.get('banos')),
    minArea: positiveInt(params.get('superficie')),
    sort: oneOf(
      SORTS.map((s) => s.value),
      params.get('orden'),
    ) ?? 'recientes',
  }
  // Un rango de precio sin moneda no tiene sentido: se ignora.
  if (!filters.currency) {
    filters.minPrice = undefined
    filters.maxPrice = undefined
  }
  return filters
}

/** Escribe los filtros en la URL, omitiendo los vacíos y los valores por defecto. */
export function serializeFilters(f: PropertyFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.operation) p.set('operacion', f.operation)
  if (f.type) p.set('tipo', f.type)
  if (f.location) p.set('ubicacion', f.location)
  if (f.currency) p.set('moneda', f.currency)
  if (f.currency && f.minPrice !== undefined) p.set('precioMin', String(f.minPrice))
  if (f.currency && f.maxPrice !== undefined) p.set('precioMax', String(f.maxPrice))
  if (f.bedrooms) p.set('dormitorios', String(f.bedrooms))
  if (f.bathrooms) p.set('banos', String(f.bathrooms))
  if (f.minArea) p.set('superficie', String(f.minArea))
  if (f.sort !== 'recientes') p.set('orden', f.sort)
  return p
}

export function matches(p: Property, f: PropertyFilters): boolean {
  if (f.operation && p.operation !== f.operation) return false
  if (f.type && p.type !== f.type) return false
  if (f.location && p.location !== f.location) return false
  if (f.currency) {
    // Los importes sólo se comparan dentro de la misma moneda.
    if (p.currency !== f.currency) return false
    if (f.minPrice !== undefined && p.price < f.minPrice) return false
    if (f.maxPrice !== undefined && p.price > f.maxPrice) return false
  }
  if (f.bedrooms && p.bedrooms < f.bedrooms) return false
  if (f.bathrooms && p.bathrooms < f.bathrooms) return false
  if (f.minArea && Math.max(p.coveredArea, p.totalArea) < f.minArea) return false
  return true
}

/** Orden de los grupos de precio: moneda y tipo de operación. */
const GROUP_ORDER: Record<string, number> = {
  'venta-USD': 0,
  'alquiler-USD': 1,
  'alquiler-ARS': 2,
  'venta-ARS': 3,
}
export const priceGroupKey = (p: Pick<Property, 'operation' | 'currency'>): string => `${p.operation}-${p.currency}`

/**
 * Ordena sin comparar importes que no son comparables: al ordenar por precio,
 * primero agrupa por moneda y por operación (un alquiler mensual no se compara
 * con un precio de venta) y sólo dentro de cada grupo compara el importe.
 */
export function sortProperties(list: Property[], sort: SortOption): Property[] {
  const copy = [...list]
  if (sort === 'recientes') {
    return copy.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  }
  const dir = sort === 'menor-precio' ? 1 : -1
  return copy.sort((a, b) => {
    const ga = GROUP_ORDER[priceGroupKey(a)] ?? 9
    const gb = GROUP_ORDER[priceGroupKey(b)] ?? 9
    if (ga !== gb) return ga - gb
    return (a.price - b.price) * dir
  })
}

export interface PriceGroup {
  key: string
  currency: Currency
  operation: Operation
  items: Property[]
}

/** Divide una lista ordenada por precio en grupos de moneda y operación, conservando el orden. */
export function groupByPrice(list: Property[]): PriceGroup[] {
  const groups: PriceGroup[] = []
  for (const p of list) {
    const key = priceGroupKey(p)
    const last = groups.at(-1)
    if (last && last.key === key) last.items.push(p)
    else groups.push({ key, currency: p.currency, operation: p.operation, items: [p] })
  }
  return groups
}

export function applyFilters(list: Property[], f: PropertyFilters): Property[] {
  return sortProperties(
    list.filter((p) => matches(p, f)),
    f.sort,
  )
}

/** Cantidad de filtros activos (sin contar el orden). */
export function activeFilterCount(f: PropertyFilters): number {
  return [
    f.operation,
    f.type,
    f.location,
    f.currency,
    f.minPrice,
    f.maxPrice,
    f.bedrooms,
    f.bathrooms,
    f.minArea,
  ].filter((v) => v !== undefined && v !== 0).length
}

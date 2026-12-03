import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { DEFAULT_FILTERS, parseFilters, serializeFilters } from '@/lib/filters'
import type { PropertyFilters } from '@/types/property'

/** Los filtros del catálogo viven en la URL: se pueden compartir y sobreviven al recargar. */
export function usePropertyFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])

  const setFilters = useCallback(
    (next: PropertyFilters) => setParams(serializeFilters(next), { replace: true, preventScrollReset: true }),
    [setParams],
  )

  const update = useCallback(
    (patch: Partial<PropertyFilters>) => {
      const merged: PropertyFilters = { ...filters, ...patch }
      if ('currency' in patch && patch.currency !== filters.currency) {
        merged.minPrice = undefined
        merged.maxPrice = undefined
      }
      setFilters(merged)
    },
    [filters, setFilters],
  )

  const reset = useCallback(() => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort }), [filters.sort, setFilters])

  return { filters, update, setFilters, reset }
}

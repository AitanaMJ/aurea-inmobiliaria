import { properties } from '@/data/properties'
import { applyFilters } from '@/lib/filters'
import type { Property, PropertyFilters } from '@/types/property'

/**
 * Capa de acceso a datos. Hoy lee el catálogo local de forma síncrona;
 * para conectar una API, reemplazá estas funciones por llamadas fetch
 * manteniendo las firmas (o envolvelas en un hook asíncrono).
 */
export const propertyService = {
  all(): Property[] {
    return properties
  },
  featured(): Property[] {
    return properties.filter((p) => p.featured)
  },
  bySlug(slug: string): Property | undefined {
    return properties.find((p) => p.slug === slug)
  },
  byIds(ids: string[]): Property[] {
    return ids.map((id) => properties.find((p) => p.id === id)).filter((p): p is Property => Boolean(p))
  },
  search(filters: PropertyFilters): Property[] {
    return applyFilters(properties, filters)
  },
  /** Relacionadas: misma ubicación o mismo tipo, priorizando ambas. */
  related(p: Property, limit = 3): Property[] {
    return properties
      .filter((o) => o.id !== p.id)
      .map((o) => ({ o, score: (o.location === p.location ? 2 : 0) + (o.type === p.type ? 1 : 0) + (o.operation === p.operation ? 1 : 0) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || b.o.publishedAt.localeCompare(a.o.publishedAt))
      .slice(0, limit)
      .map(({ o }) => o)
  },
  countByLocation(slug: Property['location']): number {
    return properties.filter((p) => p.location === slug).length
  },
}

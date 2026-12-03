import { describe, expect, it } from 'vitest'
import { activeFilterCount, applyFilters, groupByPrice, parseFilters, serializeFilters, sortProperties } from './filters'
import { properties } from '@/data/properties'

describe('parseFilters / serializeFilters', () => {
  it('lee filtros válidos desde la URL', () => {
    const f = parseFilters(new URLSearchParams('operacion=venta&tipo=casa&ubicacion=yerba-buena&dormitorios=3&orden=menor-precio'))
    expect(f).toMatchObject({ operation: 'venta', type: 'casa', location: 'yerba-buena', bedrooms: 3, sort: 'menor-precio' })
  })

  it('descarta valores inválidos', () => {
    const f = parseFilters(new URLSearchParams('operacion=permuta&tipo=castillo&ubicacion=marte&dormitorios=-2&orden=azar'))
    expect(f).toEqual({ sort: 'recientes', operation: undefined, type: undefined, location: undefined, currency: undefined, minPrice: undefined, maxPrice: undefined, bedrooms: undefined, bathrooms: undefined, minArea: undefined })
  })

  it('ignora el rango de precio si no hay moneda', () => {
    const f = parseFilters(new URLSearchParams('precioMin=1000&precioMax=5000'))
    expect(f.minPrice).toBeUndefined()
    expect(f.maxPrice).toBeUndefined()
  })

  it('ida y vuelta sin pérdida, omitiendo valores por defecto', () => {
    const params = serializeFilters({ operation: 'alquiler', currency: 'ARS', maxPrice: 700000, sort: 'recientes' })
    expect(params.toString()).toBe('operacion=alquiler&moneda=ARS&precioMax=700000')
    expect(parseFilters(params)).toMatchObject({ operation: 'alquiler', currency: 'ARS', maxPrice: 700000 })
  })
})

describe('applyFilters', () => {
  it('combina filtros', () => {
    const r = applyFilters(properties, { operation: 'venta', location: 'yerba-buena', bedrooms: 3, sort: 'recientes' })
    expect(r.length).toBeGreaterThan(0)
    for (const p of r) {
      expect(p.operation).toBe('venta')
      expect(p.location).toBe('yerba-buena')
      expect(p.bedrooms).toBeGreaterThanOrEqual(3)
    }
  })

  it('el filtro de precio sólo compara dentro de la misma moneda', () => {
    const r = applyFilters(properties, { currency: 'ARS', maxPrice: 700000, sort: 'recientes' })
    expect(r.every((p) => p.currency === 'ARS' && p.price <= 700000)).toBe(true)
    // Una venta de USD 38.000 no entra aunque 38.000 < 700.000
    expect(r.find((p) => p.currency === 'USD')).toBeUndefined()
  })

  it('filtra por superficie mínima y baños', () => {
    const r = applyFilters(properties, { minArea: 1000, bathrooms: 3, sort: 'recientes' })
    expect(r.every((p) => Math.max(p.coveredArea, p.totalArea) >= 1000 && p.bathrooms >= 3)).toBe(true)
  })
})

describe('sortProperties', () => {
  it('ordena por más recientes', () => {
    const r = sortProperties(properties, 'recientes')
    for (let i = 1; i < r.length; i++) expect(r[i - 1]!.publishedAt >= r[i]!.publishedAt).toBe(true)
  })

  it('nunca compara monedas ni operaciones distintas al ordenar por precio', () => {
    const r = sortProperties(properties, 'menor-precio')
    const groups = groupByPrice(r)
    // Cada combinación moneda/operación aparece en un único bloque contiguo
    const keys = groups.map((g) => g.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const g of groups) {
      for (let i = 1; i < g.items.length; i++) expect(g.items[i - 1]!.price <= g.items[i]!.price).toBe(true)
    }
  })

  it('mayor precio invierte el orden dentro de cada grupo', () => {
    const groups = groupByPrice(sortProperties(properties, 'mayor-precio'))
    for (const g of groups) for (let i = 1; i < g.items.length; i++) expect(g.items[i - 1]!.price >= g.items[i]!.price).toBe(true)
  })
})

it('cuenta filtros activos sin contar el orden', () => {
  expect(activeFilterCount({ sort: 'mayor-precio' })).toBe(0)
  expect(activeFilterCount({ sort: 'recientes', type: 'casa', bedrooms: 2 })).toBe(2)
})

import { describe, expect, it } from 'vitest'
import { properties } from './properties'
import { heroImages, pageImages } from './images'
import { locations } from './locations'

describe('catálogo', () => {
  it('tiene al menos 16 propiedades con slug e id únicos', () => {
    expect(properties.length).toBeGreaterThanOrEqual(16)
    expect(new Set(properties.map((p) => p.slug)).size).toBe(properties.length)
    expect(new Set(properties.map((p) => p.id)).size).toBe(properties.length)
  })

  it('incluye todos los tipos y las cuatro ubicaciones', () => {
    for (const t of ['casa', 'departamento', 'terreno', 'local', 'duplex']) expect(properties.some((p) => p.type === t)).toBe(true)
    for (const l of locations) expect(properties.some((p) => p.location === l.slug)).toBe(true)
  })

  it('no repite fotografías entre propiedades ni con el resto del sitio', () => {
    const all = [...properties.flatMap((p) => p.images), ...heroImages, ...Object.values(pageImages), ...locations.map((l) => l.image)].map((i) => i.src)
    expect(new Set(all).size).toBe(all.length)
  })

  it('cada propiedad tiene datos coherentes', () => {
    for (const p of properties) {
      expect(p.images.length).toBeGreaterThanOrEqual(2)
      expect(p.price).toBeGreaterThan(0)
      expect(p.totalArea).toBeGreaterThanOrEqual(p.coveredArea)
      expect(p.images.every((i) => i.alt.length > 5 && i.credit.length > 1)).toBe(true)
      if (p.type === 'terreno') expect(p.bedrooms + p.bathrooms + p.coveredArea).toBe(0)
      // Ninguna dirección con número de calle
      expect(p.area).not.toMatch(/\d{2,}/)
    }
  })

  it('tiene propiedades destacadas', () => {
    expect(properties.filter((p) => p.featured).length).toBe(3)
  })
})

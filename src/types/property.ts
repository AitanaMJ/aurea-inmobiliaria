export type Operation = 'venta' | 'alquiler'

export type PropertyType = 'casa' | 'departamento' | 'terreno' | 'local' | 'duplex'

export type Currency = 'USD' | 'ARS'

export type LocationSlug = 'yerba-buena' | 'san-miguel-de-tucuman' | 'tafi-viejo' | 'san-javier'

export interface PropertyImage {
  /** URL base de la foto (sin parámetros de tamaño) */
  src: string
  alt: string
  credit: string
}

export interface Property {
  id: string
  slug: string
  /** Código de referencia interno, útil para consultas */
  ref: string
  name: string
  operation: Operation
  type: PropertyType
  location: LocationSlug
  /** Zona aproximada, nunca una dirección particular */
  area: string
  price: number
  currency: Currency
  /** Expensas mensuales en ARS, si corresponde */
  expenses?: number
  coveredArea: number
  totalArea: number
  bedrooms: number
  bathrooms: number
  garage: number
  yearBuilt?: number
  summary: string
  description: string[]
  features: string[]
  amenities: string[]
  images: PropertyImage[]
  featured: boolean
  publishedAt: string
}

export interface Location {
  slug: LocationSlug
  name: string
  short: string
  description: string
  /** Centro aproximado de la localidad, para el mapa orientativo */
  center: { lat: number; lng: number }
  image: PropertyImage
}

export type SortOption = 'recientes' | 'menor-precio' | 'mayor-precio'

export interface PropertyFilters {
  operation?: Operation
  type?: PropertyType
  location?: LocationSlug
  currency?: Currency
  minPrice?: number
  maxPrice?: number
  bedrooms?: number
  bathrooms?: number
  minArea?: number
  sort: SortOption
}

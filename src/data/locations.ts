import type { Location, LocationSlug } from '@/types/property'
import { img } from './images'

export const locations: Location[] = [
  {
    slug: 'yerba-buena',
    name: 'Yerba Buena',
    short: 'Verde, calma y el cerro a la vista',
    description: 'Calles arboladas, casas con jardín y la sierra de San Javier como telón de fondo.',
    center: { lat: -26.8167, lng: -65.3167 },
    image: img('1568554628085-4eec26679e30', 'Colinas verdes cubiertas de vegetación en Tucumán', 'Diego Vitali'),
  },
  {
    slug: 'san-miguel-de-tucuman',
    name: 'San Miguel de Tucumán',
    short: 'La ciudad, a pie',
    description: 'Departamentos y casas en barrios consolidados, cerca de todo lo que la ciudad ofrece.',
    center: { lat: -26.8241, lng: -65.2226 },
    image: img('1706625997777-8f432fe71ce1', 'Edificio histórico con torre de reloj en el centro de la ciudad', 'Dario Vera'),
  },
  {
    slug: 'tafi-viejo',
    name: 'Tafí Viejo',
    short: 'Espacio, quintas y aire de pueblo',
    description: 'Lotes amplios y casas quinta a pocos minutos de la capital, entre limoneros y cerros.',
    center: { lat: -26.7322, lng: -65.2589 },
    image: img('1559861426-5b187d41b97f', 'Panorámica de cerros tucumanos en un día despejado', 'Bruna Fiscuk'),
  },
  {
    slug: 'san-javier',
    name: 'San Javier',
    short: 'Vivir en la montaña',
    description: 'Casas y terrenos en altura, rodeados de bosque y con vistas abiertas al valle.',
    center: { lat: -26.7867, lng: -65.3897 },
    image: img('1583153240893-df9c717ffd7e', 'Vista aérea de montañas verdes y pardas en Tucumán', 'Nicolás Perondi'),
  },
]

export const locationBySlug = (slug: LocationSlug): Location => {
  const found = locations.find((l) => l.slug === slug)
  if (!found) throw new Error(`Ubicación desconocida: ${slug}`)
  return found
}

export const isLocationSlug = (value: string | null | undefined): value is LocationSlug =>
  locations.some((l) => l.slug === value)

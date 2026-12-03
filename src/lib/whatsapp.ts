import { site } from '@/config/site'
import type { Property } from '@/types/property'
import { formatPrice, operationLabel } from './format'
import { locationBySlug } from '@/data/locations'

export function propertyWhatsAppMessage(p: Property, url: string): string {
  const loc = locationBySlug(p.location).name
  return [
    `Hola, ÁUREA. Me interesa la propiedad "${p.name}" (ref. ${p.ref}).`,
    `${operationLabel[p.operation]} en ${loc} · ${formatPrice(p)}.`,
    '¿Podemos coordinar una visita o recibir más información?',
    url,
  ].join('\n')
}

export const whatsappUrl = (text: string, number: string = site.whatsapp): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`

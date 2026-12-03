import { describe, expect, it } from 'vitest'
import { formatArea, formatMoney, formatPrice } from './format'
import { propertyWhatsAppMessage, whatsappUrl } from './whatsapp'
import { properties } from '@/data/properties'

describe('formato', () => {
  it('muestra la moneda siempre explícita', () => {
    expect(formatMoney(485000, 'USD')).toBe('USD 485.000')
    expect(formatMoney(650000, 'ARS')).toBe('ARS 650.000')
  })
  it('agrega "/ mes" a los alquileres', () => {
    expect(formatPrice({ price: 650000, currency: 'ARS', operation: 'alquiler' })).toBe('ARS 650.000 / mes')
    expect(formatPrice({ price: 95000, currency: 'USD', operation: 'venta' })).toBe('USD 95.000')
  })
  it('formatea superficies', () => {
    expect(formatArea(1200)).toBe('1.200 m²')
  })
})

describe('WhatsApp', () => {
  it('arma un mensaje personalizado según la propiedad', () => {
    const p = properties[0]!
    const msg = propertyWhatsAppMessage(p, 'https://ejemplo.test/x')
    expect(msg).toContain(p.name)
    expect(msg).toContain(p.ref)
    expect(msg).toContain('USD 485.000')
    const url = whatsappUrl(msg, '5490000000000')
    expect(url.startsWith('https://wa.me/5490000000000?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1]!)).toBe(msg)
  })
})

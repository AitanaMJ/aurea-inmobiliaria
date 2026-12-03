import { describe, expect, it } from 'vitest'
import { isEmail, isPhone, validateAppraisal, validateContact } from './validation'
import { submitLead } from '@/services/leadService'

const valid = { fullName: 'Ana Pérez', phone: '381 555-1234', email: 'ana@correo.com', propertyType: 'casa', location: 'yerba-buena', area: '180', comments: '' }

describe('validación de tasación', () => {
  it('acepta un formulario completo', () => {
    expect(validateAppraisal(valid)).toEqual({})
  })
  it('marca cada campo obligatorio vacío', () => {
    const e = validateAppraisal({ fullName: '', phone: '', email: '', propertyType: '', location: '', area: '', comments: '' })
    expect(Object.keys(e).sort()).toEqual(['area', 'email', 'fullName', 'location', 'phone', 'propertyType'])
  })
  it('exige nombre y apellido, correo y teléfono válidos y superficie positiva', () => {
    const e = validateAppraisal({ ...valid, fullName: 'Ana', email: 'ana@', phone: '123', area: '-4' })
    expect(e.fullName).toBeDefined()
    expect(e.email).toBeDefined()
    expect(e.phone).toBeDefined()
    expect(e.area).toBeDefined()
  })
})

describe('validación de contacto', () => {
  it('el teléfono es opcional pero si está debe ser válido', () => {
    const base = { fullName: 'Ana', email: 'ana@correo.com', phone: '', reason: 'Quiero comprar', message: 'Hola, quisiera más información.' }
    expect(validateContact(base)).toEqual({})
    expect(validateContact({ ...base, phone: '12' }).phone).toBeDefined()
  })
})

describe('helpers', () => {
  it('reconoce correos y teléfonos', () => {
    expect(isEmail('a@b.co')).toBe(true)
    expect(isEmail('a@b')).toBe(false)
    expect(isPhone('+54 9 381 555-1234')).toBe(true)
    expect(isPhone('555')).toBe(false)
  })
})

describe('leadService', () => {
  it('sin endpoint NO envía: devuelve modo demo', async () => {
    const r = await submitLead('tasacion', { a: '1' }, undefined)
    expect(r.status).toBe('demo')
  })
})

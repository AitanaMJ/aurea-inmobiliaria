export type Errors<T extends string> = Partial<Record<T, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const isEmail = (v: string): boolean => EMAIL.test(v.trim())

/** Acepta teléfonos argentinos con o sin +54, espacios, guiones o paréntesis. */
export const isPhone = (v: string): boolean => {
  const digits = v.replace(/[^\d]/g, '')
  return digits.length >= 8 && digits.length <= 15
}

export interface AppraisalForm {
  fullName: string
  phone: string
  email: string
  propertyType: string
  location: string
  area: string
  comments: string
}

export type AppraisalField = keyof AppraisalForm

export function validateAppraisal(v: AppraisalForm): Errors<AppraisalField> {
  const e: Errors<AppraisalField> = {}
  const name = v.fullName.trim()
  if (!name) e.fullName = 'Escribí tu nombre y apellido.'
  else if (name.split(/\s+/).length < 2) e.fullName = 'Necesitamos nombre y apellido.'
  if (!v.phone.trim()) e.phone = 'Dejanos un teléfono para llamarte.'
  else if (!isPhone(v.phone)) e.phone = 'Revisá el número: debe tener entre 8 y 15 dígitos.'
  if (!v.email.trim()) e.email = 'Escribí tu correo electrónico.'
  else if (!isEmail(v.email)) e.email = 'El correo no parece válido. Ej.: nombre@correo.com'
  if (!v.propertyType) e.propertyType = 'Elegí el tipo de propiedad.'
  if (!v.location) e.location = 'Elegí la ubicación.'
  const area = Number(v.area)
  if (!v.area.trim()) e.area = 'Indicá una superficie aproximada.'
  else if (!Number.isFinite(area) || area <= 0) e.area = 'La superficie debe ser un número mayor a 0.'
  else if (area > 100000) e.area = 'Revisá la superficie: parece demasiado grande.'
  if (v.comments.length > 1000) e.comments = 'Los comentarios no pueden superar los 1.000 caracteres.'
  return e
}

export interface ContactForm {
  fullName: string
  email: string
  phone: string
  reason: string
  message: string
}

export type ContactField = keyof ContactForm

export function validateContact(v: ContactForm): Errors<ContactField> {
  const e: Errors<ContactField> = {}
  if (!v.fullName.trim()) e.fullName = 'Escribí tu nombre.'
  if (!v.email.trim()) e.email = 'Escribí tu correo electrónico.'
  else if (!isEmail(v.email)) e.email = 'El correo no parece válido. Ej.: nombre@correo.com'
  if (v.phone.trim() && !isPhone(v.phone)) e.phone = 'Revisá el número: debe tener entre 8 y 15 dígitos.'
  if (!v.reason) e.reason = 'Elegí un motivo de consulta.'
  if (v.message.trim().length < 10) e.message = 'Contanos un poco más (al menos 10 caracteres).'
  return e
}

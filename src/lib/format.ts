import type { Currency, Operation, Property, PropertyType } from '@/types/property'

const numberFmt = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

export const formatNumber = (n: number): string => numberFmt.format(n)

/** "USD 485.000" o "ARS 650.000". La moneda siempre va explícita. */
export const formatMoney = (amount: number, currency: Currency): string => `${currency} ${numberFmt.format(amount)}`

export const formatPrice = (p: Pick<Property, 'price' | 'currency' | 'operation'>): string =>
  p.operation === 'alquiler' ? `${formatMoney(p.price, p.currency)} / mes` : formatMoney(p.price, p.currency)

export const formatArea = (m2: number): string => `${numberFmt.format(m2)} m²`

export const operationLabel: Record<Operation, string> = {
  venta: 'Venta',
  alquiler: 'Alquiler',
}

export const typeLabel: Record<PropertyType, string> = {
  casa: 'Casa',
  departamento: 'Departamento',
  terreno: 'Terreno',
  local: 'Local comercial',
  duplex: 'Dúplex',
}

export const typeLabelPlural: Record<PropertyType, string> = {
  casa: 'Casas',
  departamento: 'Departamentos',
  terreno: 'Terrenos',
  local: 'Locales comerciales',
  duplex: 'Dúplex',
}

export const currencyLabel: Record<Currency, string> = {
  USD: 'Dólares (USD)',
  ARS: 'Pesos (ARS)',
}

export const plural = (n: number, one: string, many: string): string => `${formatNumber(n)} ${n === 1 ? one : many}`

/** Superficie principal para mostrar: cubierta si existe, si no la total. */
export const mainArea = (p: Pick<Property, 'coveredArea' | 'totalArea'>): number => (p.coveredArea > 0 ? p.coveredArea : p.totalArea)

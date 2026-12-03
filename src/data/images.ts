import type { PropertyImage } from '@/types/property'

/**
 * Todas las fotografías provienen de Unsplash y se usan bajo la Licencia Unsplash
 * (uso comercial permitido, sin atribución obligatoria; igual la damos).
 * https://unsplash.com/license
 *
 * Son fotografías ilustrativas: ninguna muestra una propiedad real en venta.
 */
export const UNSPLASH = 'https://images.unsplash.com/photo-'

export const img = (id: string, alt: string, credit: string): PropertyImage => ({
  src: `${UNSPLASH}${id}`,
  alt,
  credit,
})

/** Construye una URL dimensionada para el CDN de Unsplash (Imgix). */
export function sized(src: string, width: number, height?: number, quality = 72): string {
  if (!src.startsWith(UNSPLASH)) return src
  const params = new URLSearchParams({ auto: 'format', fit: 'crop', w: String(width), q: String(quality) })
  if (height) params.set('h', String(height))
  return `${src}?${params.toString()}`
}

export function srcSet(src: string, widths: number[], ratio?: number): string {
  return widths.map((w) => `${sized(src, w, ratio ? Math.round(w / ratio) : undefined)} ${w}w`).join(', ')
}

export const heroImages: PropertyImage[] = [
  img('1748063578185-3d68121b11ff', 'Residencia contemporánea de líneas horizontales con las luces encendidas al atardecer', 'Arthur Baudry'),
  img('1661333587575-25c87c14f398', 'Piscina de una casa moderna con un cerro de fondo', 'Leon Kohle'),
  img('1788398913509-89f16ab3ab9c', 'Patio de baldosas con plantas junto a una casa de grandes ventanales', 'David Marquez'),
]

export const pageImages = {
  aboutLamp: img('1616091606606-92d540d8f8e1', 'Lámpara colgante blanca sobre una pared clara', 'Julieta P.C.'),
  aboutWindow: img('1630699144867-37acec97df5a', 'Ventana de marco blanco que deja entrar luz natural', 'Point3D Commercial Imaging Ltd.'),
  aboutFacade: img('1625390711106-3728815ebcd9', 'Fachada de hormigón gris con aberturas profundas', 'Ricardo Gomez Angel'),
  aboutHouse: img('1560426961-a3f38f5594fb', 'Casa de muros blancos y madera entre árboles', 'Mateus Campos Felipe'),
  appraisal: img('1600185413195-78b4885f5cc0', 'Edificio blanco de volúmenes simples bajo cielo despejado', 'Fernando Santander'),
  contact: img('1657873827888-07046176c8e2', 'Vista de un jardín a través de una ventana', 'Angel Luciano'),
  hillsA: img('1559861448-455c55df6128', 'Cerros verdes y pardos bajo un cielo abierto en Tucumán', 'Bruna Fiscuk'),
  hillsB: img('1559861439-b3ca36c4161b', 'Vista aérea de una ladera de montaña en Tucumán', 'Bruna Fiscuk'),
}

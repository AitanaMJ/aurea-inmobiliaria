import { heroImages, pageImages } from '@/data/images'
import { locations } from '@/data/locations'
import { properties } from '@/data/properties'
import { useSeo } from '@/hooks/useSeo'
import type { PropertyImage } from '@/types/property'

export default function CreditsPage() {
  useSeo({ title: 'Créditos fotográficos', description: 'Fotografías utilizadas en este sitio de demostración y sus autores.' })
  const rows: { use: string; image: PropertyImage }[] = [
    ...heroImages.map((image) => ({ use: 'Portada', image })),
    ...locations.map((l) => ({ use: `Ubicación: ${l.name}`, image: l.image })),
    ...Object.values(pageImages).map((image) => ({ use: 'Páginas institucionales', image })),
    ...properties.flatMap((p) => p.images.map((image) => ({ use: p.name, image }))),
  ]
  return (
    <div className="frame pt-[clamp(2.5rem,6vw,5rem)] pb-[clamp(6rem,10vw,9rem)]">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="text-display text-forest">Créditos fotográficos</h1>
          <p className="mt-6 max-w-[44ch] text-body">
            Todas las fotografías provienen de Unsplash y se usan bajo la{' '}
            <a href="https://unsplash.com/license" target="_blank" rel="noreferrer" className="text-link font-semibold text-forest">
              Licencia Unsplash
            </a>
            . Son imágenes ilustrativas: las propiedades del catálogo son ficticias y ninguna foto muestra un inmueble real en venta o alquiler.
          </p>
          <p className="mt-4 text-body">Proyecto demo desarrollado por GAP Programming.</p>
        </div>
        <div className="overflow-x-auto lg:col-span-7">
          <table className="w-full min-w-[32rem] border-collapse text-left text-small">
            <caption className="sr-only">Fotografías y autores</caption>
            <thead>
              <tr className="border-b border-ink/30">{/* taste-skill-ignore: tabla real */}
                <th scope="col" className="py-3 pr-4 font-semibold">Uso</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Descripción</th>
                <th scope="col" className="py-3 font-semibold">Autor</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.image.src} className="border-b border-ink/15 align-top">{/* taste-skill-ignore: tabla real */}
                  <td className="py-3 pr-4">{r.use}</td>
                  <td className="py-3 pr-4">{r.image.alt}</td>
                  <td className="py-3 whitespace-nowrap">{r.image.credit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

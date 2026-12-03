import { useRef } from 'react'
import { PropertyCard } from '@/components/property/PropertyCard'
import { ButtonLink } from '@/components/ui/Button'
import { useFavorites } from '@/hooks/useFavorites'
import { useSeo } from '@/hooks/useSeo'
import { useReveal } from '@/hooks/useReveal'
import { propertyService } from '@/services/propertyService'
import { plural } from '@/lib/format'
import { Img } from '@/components/ui/Img'
import { pageImages } from '@/data/images'

export default function FavoritesPage() {
  useSeo({ title: 'Favoritos', description: 'Las propiedades que guardaste, en un solo lugar.', noindex: true })
  const { ids, clear } = useFavorites()
  const items = propertyService.byIds(ids)
  const ref = useRef<HTMLDivElement>(null)
  useReveal(ref, [items.length])

  return (
    <div ref={ref} className="frame pt-[clamp(2.5rem,6vw,5rem)] pb-[clamp(6rem,10vw,9rem)]">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-display text-forest">Favoritos</h1>
          <p className="mt-4 text-lead" aria-live="polite">
            {items.length ? plural(items.length, 'propiedad guardada', 'propiedades guardadas') : 'Todavía no guardaste propiedades'}
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={clear} className="text-link text-small font-semibold text-forest">
            Quitar todas
          </button>
        )}
      </header>

      {items.length === 0 ? (
        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,38.2fr)_minmax(0,61.8fr)] lg:items-center">
          <div className="bg-ivory-deep p-8 sm:p-10">
            <h2 className="text-title text-forest">Guardá lo que te guste</h2>
            <p className="mt-4 max-w-[44ch] text-body">
              Tocá el corazón en cualquier propiedad para guardarla acá. Quedan guardadas en este navegador, sin necesidad de crear una cuenta.
            </p>
            <ButtonLink to="/propiedades" arrow className="mt-8">
              Explorar propiedades
            </ButtonLink>
          </div>
          <div className="relative overflow-hidden golden">
            <Img image={pageImages.aboutWindow} ratio={1.618} widths={[640, 960, 1400]} sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 size-full" />
          </div>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-[var(--gutter)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PropertyCard key={p.id} property={p} reveal />
          ))}
        </div>
      )}
    </div>
  )
}

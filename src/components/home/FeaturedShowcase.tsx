import { useRef } from 'react'
import { Link } from 'react-router'
import { Img } from '@/components/ui/Img'
import { ButtonLink } from '@/components/ui/Button'
import { FavoriteButton } from '@/components/property/FavoriteButton'
import { Specs } from '@/components/property/Specs'
import { propertyService } from '@/services/propertyService'
import { formatPrice, operationLabel, typeLabel } from '@/lib/format'
import { locationBySlug } from '@/data/locations'
import { useReveal } from '@/hooks/useReveal'
import type { Property } from '@/types/property'

/* La tarjeta avanza una columna en cada fotografía: la posición marca la secuencia. */
const CARD_COLUMN = ['lg:col-start-2', 'lg:col-start-3', 'lg:col-start-4']

function Frame({ property: p, index }: { property: Property; index: number }) {
  const background = p.images[1] ?? p.images[0]
  const whole = p.images[0]
  const loc = locationBySlug(p.location)
  return (
    <article aria-labelledby={`dest-${p.id}`} className="relative isolate flex min-h-[100svh] items-end overflow-hidden lg:items-center">
      <div className="absolute inset-0 -z-10 overflow-hidden" data-reveal-mask>
        {background && (
          <div className="absolute -inset-y-[8%] inset-x-0" data-parallax="10">
            <Img image={background} widths={[800, 1200, 1800, 2400]} sizes="100vw" className="size-full" />
          </div>
        )}
      </div>
      <div className="w-full lg:frame lg:grid lg:grid-cols-4 lg:gap-[var(--gutter)]">
        <div
          data-reveal
          className={`on-dark flex w-full flex-col bg-forest p-5 text-ivory sm:p-7 lg:min-h-[52svh] lg:min-w-[19rem] ${CARD_COLUMN[index % 3]}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 id={`dest-${p.id}`} className="text-title leading-[1.02]">
                {p.name}
              </h3>
              <p className="mt-3 text-small text-sand">
                {typeLabel[p.type]} en {operationLabel[p.operation].toLowerCase()} · {loc.name}
              </p>
            </div>
            {whole && (
              <div className="w-24 shrink-0 overflow-hidden lg:hidden">
                <Img image={whole} ratio={1.5} widths={[240, 400]} sizes="96px" className="aspect-[3/2] w-full" />
              </div>
            )}
          </div>
          <p className="mt-4 text-body font-semibold tabular text-sand">{formatPrice(p)}</p>
          <Specs property={p} className="mt-3 [&_dd]:text-ivory [&_span]:!text-ivory/75 [&_svg]:!text-sand" />
          {whole && (
            <div className="mt-6 hidden overflow-hidden lg:block">
              <Img image={whole} ratio={1.5} widths={[400, 640, 900]} sizes="22vw" className="aspect-[3/2] w-full transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] hover:scale-[1.04]" />
            </div>
          )}
          <div className="mt-auto flex gap-2 pt-6">
            <ButtonLink to={`/propiedades/${p.slug}`} variant="ivory" arrow className="flex-1 justify-between">
              Ver propiedad
            </ButtonLink>
            <FavoriteButton property={p} tone="light" className="min-h-12 min-w-12" />
          </div>
        </div>
      </div>
    </article>
  )
}

export function FeaturedShowcase() {
  const ref = useRef<HTMLElement>(null)
  const featured = propertyService.featured()
  const total = propertyService.all().length
  useReveal(ref)
  return (
    <section ref={ref} aria-labelledby="destacadas-title" className="pt-[clamp(6rem,12vw,11rem)]">
      <div className="frame mb-[clamp(3rem,6vw,5rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 id="destacadas-title" data-reveal className="text-display text-forest lg:col-span-7">
          Propiedades destacadas
        </h2>
        <div className="lg:col-span-4 lg:col-start-9" data-reveal>
          <p className="max-w-[44ch] text-body">
            Tres casas elegidas por cómo resuelven la luz, el paisaje y la vida diaria. Cada una con su ficha completa, superficies y galería de fotos.
          </p>
          <Link to="/propiedades" className="text-link mt-4 inline-block text-small font-semibold text-forest">
            Ver las {total} propiedades del catálogo
          </Link>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        {featured.map((p, i) => (
          <Frame key={p.id} property={p} index={i} />
        ))}
      </div>
    </section>
  )
}

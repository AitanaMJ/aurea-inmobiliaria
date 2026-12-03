import { useRef } from 'react'
import { Link, useParams } from 'react-router'
import { Check, MessageCircle, Share2 } from 'lucide-react'
import { Gallery } from '@/components/property/Gallery'
import { FavoriteButton } from '@/components/property/FavoriteButton'
import { PropertyCard } from '@/components/property/PropertyCard'
import { ButtonAnchor } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { propertyService } from '@/services/propertyService'
import { locationBySlug } from '@/data/locations'
import { sized } from '@/data/images'
import { formatArea, formatMoney, formatPrice, operationLabel, typeLabel } from '@/lib/format'
import { propertyWhatsAppMessage, whatsappUrl } from '@/lib/whatsapp'
import { useSeo } from '@/hooks/useSeo'
import { useReveal } from '@/hooks/useReveal'
import { site } from '@/config/site'
import NotFoundPage from './NotFoundPage'
import type { Property } from '@/types/property'

function osmEmbed(lat: number, lng: number) {
  const d = 0.035
  const bbox = [lng - d, lat - d * 0.7, lng + d, lat + d * 0.7].map((n) => n.toFixed(4)).join(',')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`
}

function ShareButton({ property }: { property: Property }) {
  const toast = useToast()
  const onShare = async () => {
    const url = window.location.href
    const data = { title: `${property.name} | ${site.fullName}`, text: `${property.name} · ${formatPrice(property)}`, url }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(url)
      toast('Enlace copiado al portapapeles')
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return
      toast('No pudimos copiar el enlace. Copialo desde la barra del navegador.')
    }
  }
  return (
    <button
      type="button"
      onClick={onShare}
      className="inline-flex min-h-12 items-center justify-center gap-2 bg-ivory-deep px-4 text-small font-semibold text-forest transition-[background-color,transform] hover:bg-sand-soft active:scale-[0.97]"
    >
      <Share2 aria-hidden="true" strokeWidth={1.5} className="size-4" />
      Compartir
    </button>
  )
}

function PropertyDetail({ property: p }: { property: Property }) {
  const ref = useRef<HTMLDivElement>(null)
  const loc = locationBySlug(p.location)
  const related = propertyService.related(p)
  const shareUrl = `${site.url}/propiedades/${p.slug}`
  const waHref = whatsappUrl(propertyWhatsAppMessage(p, shareUrl))
  const isLand = p.type === 'terreno'

  useSeo({
    title: `${p.name} · ${operationLabel[p.operation]} en ${loc.name}`,
    description: `${typeLabel[p.type]} en ${operationLabel[p.operation].toLowerCase()} en ${loc.name}. ${formatPrice(p)}. ${p.summary}`,
    image: p.images[0] ? sized(p.images[0].src, 1200, 630) : undefined,
    type: 'article',
  })
  useReveal(ref, [p.id])

  const characteristics: [string, string][] = [
    ['Operación', operationLabel[p.operation]],
    ['Tipo', typeLabel[p.type]],
    ...(p.coveredArea > 0 ? ([['Superficie cubierta', formatArea(p.coveredArea)]] as [string, string][]) : []),
    ['Superficie total', formatArea(p.totalArea)],
    ...(!isLand && p.type !== 'local' ? ([['Dormitorios', String(p.bedrooms)]] as [string, string][]) : []),
    ...(!isLand ? ([['Baños', String(p.bathrooms)]] as [string, string][]) : []),
    ...(!isLand ? ([['Cochera', p.garage === 0 ? 'No' : p.garage === 1 ? '1 vehículo' : `${p.garage} vehículos`]] as [string, string][]) : []),
    ...(p.yearBuilt ? ([['Año de construcción', String(p.yearBuilt)]] as [string, string][]) : []),
    ...(p.expenses ? ([['Expensas', `${formatMoney(p.expenses, 'ARS')} / mes`]] as [string, string][]) : []),
    ['Referencia', p.ref],
  ]

  return (
    <div ref={ref} className="pb-[clamp(6rem,10vw,9rem)]">
      <div className="frame pt-6">
        <nav aria-label="Ruta de navegación" className="text-small text-ink/80">
          <ol className="flex flex-wrap gap-x-2">
            <li>
              <Link to="/propiedades" className="text-link">
                Propiedades
              </Link>
              <span aria-hidden="true"> /</span>
            </li>
            <li>
              <Link to={`/propiedades?ubicacion=${p.location}`} className="text-link">
                {loc.name}
              </Link>
              <span aria-hidden="true"> /</span>
            </li>
            <li aria-current="page" className="text-ink">
              {p.name}
            </li>
          </ol>
        </nav>

        <header className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="text-display text-forest">{p.name}</h1>
            <p className="mt-4 text-lead">
              {typeLabel[p.type]} en {operationLabel[p.operation].toLowerCase()} · {p.area}
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-small text-olive-ink">{p.operation === 'alquiler' ? 'Valor del alquiler' : 'Precio de venta'}</p>
            <p className="mt-1 font-display text-title tabular text-forest">{formatPrice(p)}</p>
            {p.expenses && <p className="mt-1 text-small text-ink/80">+ expensas {formatMoney(p.expenses, 'ARS')} / mes</p>}
          </div>
        </header>
      </div>

      <div className="frame mt-10 grid gap-10 lg:grid-cols-[minmax(0,61.8fr)_minmax(0,38.2fr)] lg:gap-[clamp(2rem,4vw,4rem)]">
        <div className="min-w-0">
          <Gallery images={p.images} title={p.name} />
        </div>

        <aside aria-label="Consulta" className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <div className="bg-forest p-6 text-ivory sm:p-8 on-dark">
            <p className="font-display text-lead font-medium">{p.summary}</p>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-small tabular">
              <div>
                <dt className="text-sand">{p.coveredArea > 0 ? 'Cubiertos' : 'Superficie'}</dt>
                <dd className="mt-1 text-body font-semibold">{formatArea(p.coveredArea > 0 ? p.coveredArea : p.totalArea)}</dd>
              </div>
              <div>
                <dt className="text-sand">Totales</dt>
                <dd className="mt-1 text-body font-semibold">{formatArea(p.totalArea)}</dd>
              </div>
              {!isLand && p.bedrooms > 0 && (
                <div>
                  <dt className="text-sand">Dormitorios</dt>
                  <dd className="mt-1 text-body font-semibold">{p.bedrooms}</dd>
                </div>
              )}
              {!isLand && (
                <div>
                  <dt className="text-sand">Baños</dt>
                  <dd className="mt-1 text-body font-semibold">{p.bathrooms}</dd>
                </div>
              )}
            </dl>
            <ButtonAnchor href={waHref} target="_blank" rel="noreferrer" variant="ivory" arrow className="mt-8 w-full justify-between">
              <span className="flex items-center gap-2">
                <MessageCircle aria-hidden="true" strokeWidth={1.6} className="size-4" />
                Consultar por WhatsApp
              </span>
            </ButtonAnchor>
            <p className="mt-3 text-small text-ivory/80">Se abre WhatsApp con un mensaje sobre esta propiedad (ref. {p.ref}). Número de demostración.</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <FavoriteButton property={p} withLabel className="min-h-12 bg-ivory-deep hover:bg-sand-soft" />
            <ShareButton property={p} />
          </div>
        </aside>
      </div>

      <div className="frame mt-[clamp(4rem,8vw,7rem)] grid gap-14 lg:grid-cols-12">
        <section aria-labelledby="desc-title" className="lg:col-span-7">
          <h2 id="desc-title" data-reveal className="text-title text-forest">
            La propiedad
          </h2>
          <div className="mt-6 flex max-w-[65ch] flex-col gap-4 text-body">
            {p.description.map((para) => (
              <p key={para.slice(0, 24)} data-reveal>
                {para}
              </p>
            ))}
          </div>
          {p.features.length > 0 && (
            <>
              <h3 data-reveal className="mt-12 font-display text-lead font-medium text-forest">
                Características
              </h3>
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} data-reveal className="flex items-start gap-3 text-body">
                    <Check aria-hidden="true" strokeWidth={1.6} className="mt-1 size-4 shrink-0 text-olive-ink" />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
          {p.amenities.length > 0 && (
            <>
              <h3 data-reveal className="mt-12 font-display text-lead font-medium text-forest">
                Amenities
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.amenities.map((a) => (
                  <li key={a} data-reveal className="bg-ivory-deep px-4 py-2 text-small font-semibold text-forest">
                    {a}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="ficha-title" className="lg:col-span-4 lg:col-start-9">
          <h2 id="ficha-title" data-reveal className="text-title text-forest">
            Ficha técnica
          </h2>
          <dl className="mt-6">
            {characteristics.map(([k, v], i) => (
              <div key={k} data-reveal className={`flex justify-between gap-6 px-4 py-3 text-body ${i % 2 === 0 ? 'bg-ivory-deep' : ''}`}>
                <dt className="text-ink/80">{k}</dt>
                <dd className="text-right font-semibold tabular">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="mapa-title" className="frame mt-[clamp(4rem,8vw,7rem)] grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="mapa-title" data-reveal className="text-title text-forest">
            Ubicación aproximada
          </h2>
          <p data-reveal className="mt-4 text-body">
            {p.area}. {loc.description}
          </p>
          <p data-reveal className="mt-4 text-small text-ink/80">
            El mapa muestra la zona, no la dirección. La ubicación exacta se comparte al coordinar una visita.
          </p>
        </div>
        <div data-reveal className="relative overflow-hidden bg-sand-soft lg:col-span-8 golden">
          <iframe
            title={`Mapa de la zona de ${loc.name}`}
            src={osmEmbed(loc.center.lat, loc.center.lng)}
            loading="lazy"
            className="absolute inset-0 size-full border-0 grayscale-[0.6] sepia-[0.15]"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="rel-title" className="frame mt-[clamp(5rem,10vw,9rem)]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="rel-title" data-reveal className="text-title text-forest">
              También te puede interesar
            </h2>
            <Link to={`/propiedades?ubicacion=${p.location}`} className="text-link text-small font-semibold text-forest">
              Más propiedades en {loc.name}
            </Link>
          </div>
          <div className="mt-10 grid gap-x-[var(--gutter)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <PropertyCard key={r.id} property={r} reveal />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function PropertyPage() {
  const { slug = '' } = useParams()
  const property = propertyService.bySlug(slug)
  if (!property) return <NotFoundPage message="La propiedad que buscás no existe o ya no está publicada." />
  return <PropertyDetail key={property.id} property={property} />
}

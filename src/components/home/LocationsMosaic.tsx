import { useRef } from 'react'
import { Link } from 'react-router'
import { Img } from '@/components/ui/Img'
import { locations } from '@/data/locations'
import { pageImages } from '@/data/images'
import { propertyService } from '@/services/propertyService'
import { plural } from '@/lib/format'
import { useReveal } from '@/hooks/useReveal'
import type { Location } from '@/types/property'

/* Posiciones en escritorio: las fotos se reúnen alrededor del título sin tocarlo. */
const DESKTOP_POS: Record<Location['slug'], string> = {
  'yerba-buena': 'lg:left-[6%] lg:top-[4%] lg:w-[18%]',
  'san-miguel-de-tucuman': 'lg:right-[7%] lg:top-[9%] lg:w-[16%]',
  'tafi-viejo': 'lg:left-[13%] lg:bottom-[3%] lg:w-[15%]',
  'san-javier': 'lg:right-[12%] lg:bottom-[0%] lg:w-[17.5%]',
}
const DRIFT: Record<Location['slug'], number> = {
  'yerba-buena': 12,
  'san-miguel-de-tucuman': 6,
  'tafi-viejo': 9,
  'san-javier': 14,
}

function LocationTile({ location, index }: { location: Location; index: number }) {
  const count = propertyService.countByLocation(location.slug)
  return (
    <li data-reveal className={`lg:absolute ${DESKTOP_POS[location.slug]} ${index % 2 === 1 ? 'translate-y-10 lg:translate-y-0' : ''}`}>
      <div data-parallax={DRIFT[location.slug]}>
        <Link to={`/propiedades?ubicacion=${location.slug}`} className="group/loc block">
          <div className="relative overflow-hidden bg-sand-soft" style={{ aspectRatio: '9 / 10' }}>
            <Img
              image={location.image}
              ratio={0.9}
              widths={[360, 540, 720]}
              sizes="(min-width: 1024px) 18vw, 46vw"
              className="absolute inset-0 size-full transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover/loc:scale-[1.06] motion-reduce:transition-none"
            />
          </div>
          <p className="mt-3 font-display text-lead leading-tight font-medium text-forest">
            <span className="underline decoration-transparent decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover/loc:decoration-current">
              {location.name}
            </span>
          </p>
          <p className="text-small text-ink/80">
            {plural(count, 'propiedad', 'propiedades')} · {location.short}
          </p>
        </Link>
      </div>
    </li>
  )
}

export function LocationsMosaic() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} aria-labelledby="ubicaciones-title" className="frame py-[clamp(6rem,12vw,11rem)]">
      <div className="relative lg:min-h-[max(100svh,52rem)]">
        <div className="relative z-10 mx-auto max-w-[30rem] text-center lg:absolute lg:left-1/2 lg:top-1/2 lg:w-[34%] lg:-translate-x-1/2 lg:-translate-y-1/2">
          <h2 id="ubicaciones-title" data-reveal className="text-title text-forest">
            Explorá por ubicación
          </h2>
          <p data-reveal className="mx-auto mt-4 max-w-[38ch] text-body">
            Del centro de San Miguel a la montaña de San Javier: cuatro maneras de vivir Tucumán, a pocos minutos una de otra.
          </p>
          <Link data-reveal to="/propiedades" className="text-link mt-5 inline-block text-small font-semibold text-forest">
            Ver todo el catálogo
          </Link>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-8 pb-10 sm:gap-x-6 lg:static lg:mt-0 lg:block lg:pb-0">
          {locations.map((l, i) => (
            <LocationTile key={l.slug} location={l} index={i} />
          ))}
        </ul>

        {/* Dos fotografías de paisaje que completan el grupo (sólo escritorio) */}
        <div aria-hidden="true" className="hidden lg:block">
          <div className="absolute left-[36%] top-[1%] w-[10%] overflow-hidden" data-parallax="16" style={{ aspectRatio: '9 / 10' }}>
            <Img image={pageImages.hillsA} ratio={0.9} widths={[300, 480]} sizes="10vw" alt="" className="size-full" />
          </div>
          <div className="absolute bottom-[4%] right-[36%] w-[9%] overflow-hidden" data-parallax="8" style={{ aspectRatio: '9 / 10' }}>
            <Img image={pageImages.hillsB} ratio={0.9} widths={[300, 480]} sizes="9vw" alt="" className="size-full" />
          </div>
        </div>
      </div>
    </section>
  )
}

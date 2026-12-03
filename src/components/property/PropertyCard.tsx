import { Link } from 'react-router'
import { Img } from '@/components/ui/Img'
import { FavoriteButton } from './FavoriteButton'
import { Specs } from './Specs'
import { formatPrice, operationLabel, typeLabel } from '@/lib/format'
import { locationBySlug } from '@/data/locations'
import type { Property } from '@/types/property'

interface Props {
  property: Property
  priority?: boolean
  sizes?: string
  /** Entrada al hacer scroll (requiere useReveal en el contenedor) */
  reveal?: boolean
}

export function PropertyCard({ property: p, reveal = false, priority = false, sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' }: Props) {
  const cover = p.images[0]
  return (
    <article className="group/card relative flex flex-col" data-reveal={reveal ? '' : undefined}>
      <div className="relative overflow-hidden bg-sand-soft golden">
        {cover && (
          <Img
            image={cover}
            ratio={1.618}
            widths={[480, 720, 960, 1280]}
            sizes={sizes}
            priority={priority}
            className="absolute inset-0 size-full transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover/card:scale-[1.04] motion-reduce:transition-none"
          />
        )}
        <span className="absolute left-0 top-0 bg-ivory px-3 py-1.5 text-small font-semibold text-forest">{operationLabel[p.operation]}</span>
        <FavoriteButton property={p} tone="light" className="absolute right-2 top-2 z-10" />
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <h3 className="text-lead leading-[1.15] font-medium">
          <Link to={`/propiedades/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-4 [&:focus-visible]:after:outline-forest">
            <span className="underline decoration-transparent decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 group-hover/card:decoration-current">{p.name}</span>
          </Link>
        </h3>
        <p className="mt-1 text-small text-olive-ink">
          {typeLabel[p.type]} · {locationBySlug(p.location).name}
        </p>
        <p className="mt-3 text-body font-semibold tabular text-forest">{formatPrice(p)}</p>
        <Specs property={p} className="mt-3" />
      </div>
    </article>
  )
}

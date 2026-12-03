import { Heart } from 'lucide-react'
import { useFavorites } from '@/hooks/useFavorites'
import { useToast } from '@/components/ui/Toast'
import type { Property } from '@/types/property'

interface Props {
  property: Pick<Property, 'id' | 'name'>
  tone?: 'light' | 'dark'
  withLabel?: boolean
  className?: string
}

export function FavoriteButton({ property, tone = 'dark', withLabel = false, className = '' }: Props) {
  const { has, toggle } = useFavorites()
  const toast = useToast()
  const active = has(property.id)
  const label = active ? `Quitar ${property.name} de favoritos` : `Guardar ${property.name} en favoritos`

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const added = toggle(property.id)
        toast(added ? 'Guardada en favoritos' : 'Quitada de favoritos')
      }}
      className={`group/fav inline-flex min-h-11 min-w-11 items-center justify-center gap-2 transition-[background-color,color,transform] duration-200 active:scale-90 ${
        tone === 'light' ? 'bg-ivory/90 text-forest hover:bg-ivory' : 'text-forest hover:bg-ivory-deep'
      } ${withLabel ? 'px-4 text-small font-semibold' : ''} ${className}`}
    >
      <Heart
        aria-hidden="true"
        strokeWidth={1.5}
        className={`size-5 transition-[transform,fill] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] ${active ? 'scale-110 fill-forest' : 'fill-transparent group-hover/fav:scale-110'}`}
      />
      {withLabel && <span>{active ? 'Guardada' : 'Guardar'}</span>}
    </button>
  )
}

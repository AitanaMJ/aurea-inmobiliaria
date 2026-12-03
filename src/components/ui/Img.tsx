import { useState, type ImgHTMLAttributes } from 'react'
import { sized, srcSet } from '@/data/images'
import type { PropertyImage } from '@/types/property'

interface ImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  image: PropertyImage
  /** Proporción ancho/alto del recorte pedido al CDN */
  ratio?: number
  widths?: number[]
  sizes?: string
  priority?: boolean
}

const DEFAULT_WIDTHS = [480, 800, 1200, 1600, 2000]

/**
 * Imagen responsive con lazy loading. Mientras carga muestra un tono de la
 * paleta; si falla, el bloque conserva su forma y su texto alternativo.
 */
export function Img({ image, alt, ratio, widths = DEFAULT_WIDTHS, sizes = '100vw', priority = false, className = '', ...rest }: ImgProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading')
  const largest = widths.at(-1) ?? 1600
  if (state === 'error') {
    return (
      <div role={alt === '' ? undefined : 'img'} aria-label={alt === '' ? undefined : image.alt} className={`bg-sand-soft ${className}`} />
    )
  }
  return (
    <img
      src={sized(image.src, largest, ratio ? Math.round(largest / ratio) : undefined)}
      srcSet={srcSet(image.src, widths, ratio)}
      sizes={sizes}
      alt={alt ?? image.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setState('loaded')}
      onError={() => setState('error')}
      data-loaded={state === 'loaded'}
      className={`bg-sand-soft object-cover transition-opacity duration-700 ease-out data-[loaded=false]:opacity-0 motion-reduce:transition-none motion-reduce:data-[loaded=false]:opacity-100 ${className}`}
      {...rest}
    />
  )
}

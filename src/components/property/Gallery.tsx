import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { Img } from '@/components/ui/Img'
import { sized } from '@/data/images'
import { EASE, gsap, lockScroll, reducedMotion, unlockScroll } from '@/lib/motion'
import type { PropertyImage } from '@/types/property'

/** Gestos de deslizamiento horizontales (táctil y mouse). */
function useSwipe(onPrev: () => void, onNext: () => void, swiped?: { current: boolean }) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onPointerDown: (e: RPointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY }
    },
    onPointerUp: (e: RPointerEvent) => {
      if (!start.current) return
      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      start.current = null
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (swiped) swiped.current = true
        ;(dx > 0 ? onPrev : onNext)()
      }
    },
    onPointerCancel: () => {
      start.current = null
    },
  }
}

function animateIn(el: HTMLElement | null, dir: number) {
  if (!el || reducedMotion()) return
  gsap.fromTo(el, { opacity: 0.35, xPercent: 2 * dir, scale: 1.02 }, { opacity: 1, xPercent: 0, scale: 1, duration: 0.45, ease: EASE.out })
}

interface LightboxProps {
  images: PropertyImage[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  title: string
}

function Lightbox({ images, index, onIndex, onClose, title }: LightboxProps) {
  const root = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const dir = useRef(1)
  const total = images.length
  const prev = useCallback(() => {
    dir.current = -1
    onIndex((index - 1 + total) % total)
  }, [index, total, onIndex])
  const next = useCallback(() => {
    dir.current = 1
    onIndex((index + 1) % total)
  }, [index, total, onIndex])
  const swipe = useSwipe(prev, next)
  const close = useCallback(() => {
    const el = root.current
    if (!el || reducedMotion()) return onClose()
    gsap.to(el, { opacity: 0, duration: 0.2, ease: 'power2.out', onComplete: onClose })
  }, [onClose])

  useEffect(() => {
    const el = root.current
    if (!el) return
    lockScroll()
    const opener = document.activeElement as HTMLElement | null
    el.querySelector<HTMLElement>('[data-close]')?.focus()
    if (!reducedMotion()) gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
    return () => {
      unlockScroll()
      opener?.focus()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'Tab' && root.current) {
        const f = Array.from(root.current.querySelectorAll<HTMLElement>('button'))
        const first = f[0]
        const last = f.at(-1)
        if (!first || !last) return
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close, prev, next])

  useLayoutEffect(() => animateIn(imgRef.current, dir.current), [index])

  const image = images[index]
  if (!image) return null
  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={`Fotos de ${title}`} className="on-dark fixed inset-0 z-[90] flex flex-col bg-ink text-ivory">
      <div className="frame flex min-h-16 shrink-0 items-center justify-between">
        <p className="text-small tabular" aria-live="polite">
          {index + 1} / {total}
        </p>
        <button data-close type="button" onClick={close} className="-mr-2 inline-flex min-h-11 items-center gap-2 px-2 text-small font-semibold hover:text-sand">
          Cerrar <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center overflow-hidden px-[var(--gutter)] select-none" {...swipe}>
        <img
          ref={imgRef}
          key={image.src}
          src={sized(image.src, 2400, undefined, 80)}
          alt={image.alt}
          draggable={false}
          className="max-h-full max-w-full object-contain"
        />
        {total > 1 && (
          <>
            <button type="button" onClick={prev} aria-label="Foto anterior" className="absolute left-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center bg-ink/70 transition-colors hover:bg-forest sm:left-6">
              <ChevronLeft aria-hidden="true" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={next} aria-label="Foto siguiente" className="absolute right-2 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center bg-ink/70 transition-colors hover:bg-forest sm:right-6">
              <ChevronRight aria-hidden="true" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>
      <p className="frame shrink-0 py-4 text-small text-ivory/80">
        {image.alt} · Foto: {image.credit} (Unsplash). Imagen ilustrativa.
      </p>
    </div>
  )
}

export function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const stageImg = useRef<HTMLDivElement>(null)
  const dir = useRef(1)
  const total = images.length

  const go = useCallback(
    (i: number, d: number) => {
      dir.current = d
      setIndex((i + total) % total)
    },
    [total],
  )
  const swiped = useRef(false)
  const swipe = useSwipe(
    () => go(index - 1, -1),
    () => go(index + 1, 1),
    swiped,
  )
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    animateIn(stageImg.current, dir.current)
  }, [index])

  const current = images[index]
  if (!current) return null

  return (
    <div>
      <div
        className="group/stage relative touch-pan-y overflow-hidden bg-sand-soft golden select-none"
        {...swipe}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(index - 1, -1)
          if (e.key === 'ArrowRight') go(index + 1, 1)
        }}
      >
        <div ref={stageImg} key={current.src} className="absolute inset-0">
          <Img image={current} ratio={1.618} priority={index === 0} widths={[640, 960, 1400, 1800, 2200]} sizes="(min-width: 1024px) 62vw, 100vw" className="size-full" draggable={false} />
        </div>
        <button
          type="button"
          onClick={() => {
            if (swiped.current) {
              swiped.current = false
              return
            }
            setOpen(true)
          }}
          className="absolute inset-0 z-[1] cursor-zoom-in focus-visible:outline-offset-[-4px]"
          aria-label={`Ampliar foto ${index + 1} de ${total}: ${current.alt}`}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 z-[2] inline-flex items-center gap-2 bg-ivory px-3 py-2 text-small font-semibold text-forest opacity-100 transition-opacity lg:opacity-0 lg:group-hover/stage:opacity-100">
          <Expand aria-hidden="true" className="size-4" strokeWidth={1.6} /> Ampliar
        </span>
        {total > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1, -1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 z-[2] inline-flex size-11 -translate-y-1/2 items-center justify-center bg-ivory/90 text-forest transition-[background-color,transform] hover:bg-ivory active:scale-95">
              <ChevronLeft aria-hidden="true" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => go(index + 1, 1)} aria-label="Foto siguiente" className="absolute right-3 top-1/2 z-[2] inline-flex size-11 -translate-y-1/2 items-center justify-center bg-ivory/90 text-forest transition-[background-color,transform] hover:bg-ivory active:scale-95">
              <ChevronRight aria-hidden="true" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-3 flex items-start justify-between gap-4">
          <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Miniaturas">
            {images.map((im, i) => (
              <li key={im.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i, i > index ? 1 : -1)}
                  aria-label={`Ver foto ${i + 1}: ${im.alt}`}
                  aria-current={i === index}
                  className="relative block w-20 overflow-hidden golden transition-transform duration-150 active:scale-[0.97] sm:w-28"
                >
                  <Img image={im} ratio={1.618} widths={[200, 320]} sizes="112px" alt="" className={`size-full transition-opacity duration-300 ${i === index ? 'opacity-100' : 'opacity-55 hover:opacity-90'}`} />
                  <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[3px] origin-left bg-forest transition-transform duration-500 ease-[var(--ease-out-expo)] ${i === index ? 'scale-x-100' : 'scale-x-0'}`} />
                </button>
              </li>
            ))}
          </ul>
          <p className="shrink-0 pt-1 text-small tabular text-ink/80">
            {index + 1} / {total}
          </p>
        </div>
      )}

      {open && <Lightbox images={images} index={index} onIndex={setIndex} onClose={() => setOpen(false)} title={title} />}
    </div>
  )
}

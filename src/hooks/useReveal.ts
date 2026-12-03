import { useLayoutEffect, type RefObject } from 'react'
import { DUR, EASE, gsap, reducedMotion, ScrollTrigger } from '@/lib/motion'

/**
 * Entradas de sección. Dentro del contenedor:
 *  - [data-reveal]       sube 24px y aparece; los hermanos se escalonan 80ms.
 *  - [data-reveal-mask]  la fotografía se descubre de abajo hacia arriba.
 *  - [data-parallax="n"] se desplaza n% de su altura mientras cruza la pantalla.
 * Si el movimiento está reducido, no se toca nada: el contenido ya es visible.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || reducedMotion()) return
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', root)
      ScrollTrigger.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: DUR.reveal, ease: EASE.out, stagger: 0.08, overwrite: true }),
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal-mask]', root).forEach((el) => {
        const img = el.querySelector('img')
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
        tl.to(el, { clipPath: 'inset(0 0 0% 0)', duration: DUR.mask, ease: EASE.inOut })
        if (img) tl.from(img, { scale: 1.12, duration: DUR.mask + 0.4, ease: EASE.out }, 0)
      })

      gsap.utils.toArray<HTMLElement>('[data-parallax]', root).forEach((el) => {
        const amount = Number(el.dataset.parallax ?? 8)
        gsap.fromTo(
          el,
          { yPercent: -amount / 2 },
          {
            yPercent: amount / 2,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

      // Red de seguridad: al llegar al final de la página, todo lo pendiente aparece.
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'bottom bottom+=2',
        once: true,
        onEnter: () => {
          gsap.to(gsap.utils.toArray('[data-reveal]', root), { opacity: 1, y: 0, duration: DUR.base, ease: EASE.out, overwrite: 'auto' })
          gsap.to(gsap.utils.toArray('[data-reveal-mask]', root), { clipPath: 'inset(0 0 0% 0)', duration: DUR.base, overwrite: 'auto' })
        },
      })
    }, root)
    // Las imágenes cambian la altura de la página al cargar: recalcular.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => {
      window.removeEventListener('load', refresh)
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

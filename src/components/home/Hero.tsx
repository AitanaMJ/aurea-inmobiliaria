import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { heroImages } from '@/data/images'
import { Img } from '@/components/ui/Img'
import { HeroSearch } from '@/components/search/HeroSearch'
import { site } from '@/config/site'
import { DUR, EASE, gsap, reducedMotion } from '@/lib/motion'

const HOLD_MS = 6000

/**
 * Hero: hoja marfil a la izquierda (38,2 %) y fotografía a la derecha (61,8 %).
 * La foto cambia lentamente, como la luz en una habitación.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  // Fundido lento entre fotografías; se pausa con la pestaña oculta y con movimiento reducido.
  useEffect(() => {
    if (reducedMotion()) return
    let timer: number | undefined
    const tick = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) setActive((i) => (i + 1) % heroImages.length)
        tick()
      }, HOLD_MS)
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [])

  // Entrada: el título sube línea por línea, la foto se descubre con una máscara.
  useLayoutEffect(() => {
    const el = root.current
    if (!el || reducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE.out } })
      tl.fromTo('[data-hero-photo]', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.4, ease: 'expo.inOut' })
        .fromTo('[data-hero-photo] [data-hero-scale]', { scale: 1.18 }, { scale: 1, duration: 2.2 }, 0)
        .fromTo('[data-hero-line]', { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.1 }, 0.35)
        .fromTo('[data-hero-fade]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: DUR.reveal, stagger: 0.08 }, 0.75)
      // Desplazamiento sutil de la foto mientras se sale del hero
      gsap.to('[data-hero-scale]', {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} aria-labelledby="hero-title" className="frame pb-6 lg:pb-[var(--gutter)]">
      <div className="grid gap-3 lg:min-h-[calc(100svh-var(--header-h)-var(--gutter))] lg:grid-cols-[minmax(0,38.2fr)_minmax(0,61.8fr)]">
        {/* Fotografía: primero en el teléfono */}
        <div className="relative order-first h-[56svh] min-h-80 overflow-hidden lg:order-last lg:h-auto">
          <div data-hero-photo className="absolute inset-0 overflow-hidden">
            <div data-hero-scale className="absolute -inset-y-[6%] inset-x-0 will-change-transform">
              {heroImages.map((image, i) => (
                <Img
                  key={image.src}
                  image={image}
                  priority={i === 0}
                  widths={[800, 1200, 1600, 2200, 2800]}
                  sizes="(min-width: 1024px) 62vw, 100vw"
                  aria-hidden={i !== active}
                  className={`absolute inset-0 size-full transition-opacity duration-[1600ms] ease-in-out ${i === active ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex min-h-14 items-center justify-between gap-4 bg-ivory px-4 text-small text-ink sm:px-5">
            <span>Atención con cita previa</span>
            <span className="text-right">{site.region}</span>
          </div>
        </div>

        {/* Hoja */}
        <div className="flex flex-col justify-center pt-8 pb-4 lg:py-16 lg:pr-[clamp(1rem,3vw,4rem)]">
          <h1 id="hero-title" className="font-display text-[clamp(2.75rem,4.1vw+0.4rem,5.75rem)] leading-[0.98] tracking-[-0.025em] text-forest">
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-line className="block">Encontrá tu lugar</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-line className="block">en el mundo.</span>
            </span>
          </h1>
          <p data-hero-fade className="mt-6 max-w-[34ch] text-lead text-ink">
            Propiedades que acompañan tu manera de vivir.
          </p>
          <div data-hero-fade className="mt-10 lg:mt-14">
            <HeroSearch />
          </div>
        </div>
      </div>
    </section>
  )
}

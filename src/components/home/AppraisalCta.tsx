import { useLayoutEffect, useRef } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { gsap, reducedMotion } from '@/lib/motion'
import { useReveal } from '@/hooks/useReveal'

/** La invitación a tasar es una tarjeta apoyada sobre el campo arena. */
export function AppraisalCta() {
  const ref = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  useReveal(ref)

  // La tarjeta se endereza apenas mientras cruza la pantalla.
  useLayoutEffect(() => {
    if (!card.current || !ref.current || reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        card.current,
        { rotate: 4, y: 60 },
        { rotate: 2, y: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center center', scrub: 0.6 } },
      )
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} aria-labelledby="tasar-title" className="relative overflow-hidden bg-sand">
      <div className="frame grid min-h-[80svh] gap-12 pt-[clamp(5rem,9vw,8rem)] lg:grid-cols-12 lg:items-end">
        <p data-reveal className="max-w-[26ch] text-lead text-ink lg:col-span-4 lg:mb-16">
          ¿Pensás vender o alquilar tu casa? Empezá por saber cuánto vale hoy, con alguien que conoce la zona.
        </p>
        <div className="lg:col-span-7 lg:col-start-6">
          <div
            ref={card}
            className="mx-auto -mb-16 flex w-[92%] rotate-1 flex-col items-center bg-ivory px-6 pt-10 pb-24 text-center sm:px-12 lg:mx-0 lg:-mb-[60px] lg:aspect-[7/5] lg:w-full lg:rotate-2 lg:justify-center lg:pb-20"
          >
            <h2 id="tasar-title" className="text-title text-forest">
              Tasá tu propiedad
            </h2>
            <p className="mt-4 max-w-[40ch] text-body">
              Coordinamos una visita, analizamos propiedades comparables de la zona y te entregamos un informe claro con el valor estimado de venta o de alquiler.
            </p>
            <ButtonLink to="/tasaciones" arrow className="mt-8 min-h-14 w-full max-w-md justify-between">
              Solicitar una tasación
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

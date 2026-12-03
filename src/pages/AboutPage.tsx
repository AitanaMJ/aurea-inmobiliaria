import { useRef } from 'react'
import { Img } from '@/components/ui/Img'
import { ButtonLink } from '@/components/ui/Button'
import { RegionSketch } from '@/components/home/AboutAurea'
import { pageImages } from '@/data/images'
import { useSeo } from '@/hooks/useSeo'
import { useReveal } from '@/hooks/useReveal'

const SERVICES = [
  { title: 'Compra', text: 'Te ayudamos a definir qué buscás, filtramos opciones reales y te acompañamos en cada visita y en la negociación.' },
  { title: 'Venta', text: 'Tasamos, preparamos la publicación con fotos y ficha completa, y filtramos a los interesados antes de cada visita.' },
  { title: 'Alquiler', text: 'Para propietarios e inquilinos: contratos claros, requisitos explicados de antemano y seguimiento durante el contrato.' },
  { title: 'Tasación', text: 'Un valor fundamentado en la propiedad, su estado y las operaciones comparables de la zona.' },
]

const WAYS = [
  { title: 'Una persona, de principio a fin', text: 'Tenés un interlocutor que conoce tu caso. No vas a repetir la misma historia a tres personas distintas.' },
  { title: 'Información completa antes de visitar', text: 'Superficies, estado, expensas y documentación: lo sabés antes de moverte de tu casa.' },
  { title: 'Tiempo para decidir', text: 'Comprar, vender o alquilar es una decisión grande. Te damos datos, no presión.' },
]

export default function AboutPage() {
  useSeo({ title: 'Nosotros', description: 'Una inmobiliaria en Tucumán que trabaja con atención personalizada, información completa y acompañamiento en todo el proceso.' })
  const ref = useRef<HTMLDivElement>(null)
  useReveal(ref)
  return (
    <div ref={ref} className="pb-[clamp(6rem,10vw,9rem)]">
      <section aria-labelledby="nos-title" className="frame grid gap-8 pt-[clamp(2.5rem,6vw,5rem)] lg:grid-cols-12 lg:items-end">
        <h1 id="nos-title" data-reveal className="text-display text-forest lg:col-span-6">
          Nosotros
        </h1>
        <p data-reveal className="max-w-[44ch] text-lead lg:col-span-6">
          ÁUREA nace de una idea simple: la casa correcta se encuentra conversando, no acumulando avisos. Trabajamos en Yerba Buena, San Miguel de Tucumán,
          Tafí Viejo y San Javier.
        </p>
      </section>

      <div className="frame mt-12">
        <div className="relative h-[min(78svh,52rem)] overflow-hidden" data-reveal-mask>
          <div className="absolute -inset-y-[8%] inset-x-0" data-parallax="10">
            <Img image={pageImages.aboutFacade} priority widths={[800, 1400, 2000, 2600]} sizes="100vw" className="size-full" />
          </div>
        </div>
      </div>

      <section aria-labelledby="serv-title" className="frame mt-[clamp(5rem,10vw,9rem)] grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="serv-title" data-reveal className="text-title text-forest">
            Qué hacemos
          </h2>
          <p data-reveal className="mt-4 max-w-[36ch] text-body">
            Cuatro servicios, una misma manera de trabajar.
          </p>
        </div>
        <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-8">
          {SERVICES.map((s) => (
            <li key={s.title} data-reveal>
              <h3 className="font-display text-title leading-none text-forest">{s.title}</h3>
              <p className="mt-4 max-w-[42ch] text-body">{s.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="como-title" className="mt-[clamp(5rem,10vw,9rem)] bg-forest py-[clamp(5rem,9vw,8rem)] text-ivory on-dark">
        <div className="frame grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="como-title" data-reveal className="text-title">
              Cómo trabajamos
            </h2>
            <div data-reveal className="mt-10 bg-forest-soft">
              <RegionSketch className="w-full" />
            </div>
          </div>
          <ul className="flex flex-col gap-10 lg:col-span-6 lg:col-start-7">
            {WAYS.map((w) => (
              <li key={w.title} data-reveal>
                <h3 className="font-display text-lead font-medium text-sand">{w.title}</h3>
                <p className="mt-3 max-w-[48ch] text-body text-ivory/90">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cierre-title" className="frame mt-[clamp(5rem,10vw,9rem)] grid gap-10 lg:grid-cols-[minmax(0,61.8fr)_minmax(0,38.2fr)] lg:items-center">
        <div className="relative overflow-hidden golden" data-reveal-mask>
          <Img image={pageImages.aboutLamp} ratio={1.618} widths={[640, 960, 1400]} sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 size-full" />
        </div>
        <div>
          <h2 id="cierre-title" data-reveal className="text-title text-forest">
            Hablemos de tu próximo lugar
          </h2>
          <p data-reveal className="mt-4 max-w-[40ch] text-body">
            Si estás pensando en mudarte, vender o alquilar, empecemos por una charla sin compromiso.
          </p>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/contacto" arrow>
              Contactanos
            </ButtonLink>
            <ButtonLink to="/tasaciones" variant="quiet">
              Pedir una tasación
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  )
}

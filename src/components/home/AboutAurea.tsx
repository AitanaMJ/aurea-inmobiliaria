import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Img } from '@/components/ui/Img'
import { pageImages } from '@/data/images'
import { site } from '@/config/site'
import { useReveal } from '@/hooks/useReveal'

function LocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = window.setInterval(() => setTime(fmt()), 15_000)
    return () => window.clearInterval(t)
  }, [])
  return <time className="tabular">{time} h</time>
}

/** Esquema de la zona de trabajo: la sierra al oeste, la llanura al este. */
export function RegionSketch({ className = '' }: { className?: string }) {
  const points = [
    { name: 'San Javier', x: 92, y: 120 },
    { name: 'Tafí Viejo', x: 214, y: 92 },
    { name: 'Yerba Buena', x: 186, y: 170 },
    { name: 'San Miguel', x: 300, y: 182 },
  ]
  return (
    <svg viewBox="0 0 400 260" role="img" aria-label="Esquema orientativo: San Javier en la sierra, Yerba Buena y Tafí Viejo al pie, San Miguel de Tucumán en la llanura" className={className}>
      <path
        d="M0 260V96l26-22 18 10 22-34 20 18 18-30 26 32 16-12 24 38 20 4 26 40 30 14 40 16 54 8 80 4V260Z"
        fill="#202820"
        opacity="0.9"
      />
      <path d="M0 260V150l40-18 34 10 40-6 50 26 70 22 166 12V260Z" fill="#78816b" />
      {points.map((p) => (
        <g key={p.name}>
          <circle cx={p.x} cy={p.y} r="5" fill="#f5f2eb" />
          <text x={p.x + 10} y={p.y + 4} fill="#f5f2eb" fontFamily="Manrope Variable, Manrope, sans-serif" fontSize="13" fontWeight="600">
            {p.name}
          </text>
        </g>
      ))}
    </svg>
  )
}

const PRINCIPLES = [
  { title: 'Escuchamos primero', text: 'Antes de mostrarte una propiedad, entendemos cómo vivís y qué necesitás.' },
  { title: 'Mostramos lo que es', text: 'Fichas completas, superficies reales y respuestas claras, sin letra chica.' },
  { title: 'Acompañamos hasta el final', text: 'Visitas, documentación y firma: una misma persona te sigue en todo el proceso.' },
]

export function AboutAurea() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} aria-labelledby="sobre-title" className="frame pb-[clamp(6rem,12vw,11rem)]">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="sobre-title" data-reveal className="text-display text-forest">
            Sobre ÁUREA
          </h2>
          <p data-reveal className="mt-6 max-w-[40ch] text-lead">
            Somos una inmobiliaria pensada para que comprar, vender o alquilar sea una conversación, no un trámite. Trabajamos con pocas propiedades
            a la vez para conocer cada una a fondo.
          </p>
          <Link data-reveal to="/nosotros" className="text-link mt-6 inline-block text-small font-semibold text-forest">
            Conocé cómo trabajamos
          </Link>
        </div>
        <ul className="grid gap-9 self-end lg:col-span-5 lg:col-start-8">
          {PRINCIPLES.map((p) => (
            <li key={p.title} data-reveal>
              <h3 className="font-display text-lead font-medium text-forest">{p.title}</h3>
              <p className="mt-2 text-body">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-[clamp(3.5rem,6vw,4.5rem)] grid gap-4 lg:grid-cols-12">
        <div className="relative lg:col-span-8">
          <div className="relative overflow-hidden golden" data-reveal-mask>
            <Img image={pageImages.aboutHouse} ratio={1.618} widths={[640, 960, 1400, 1800]} sizes="(min-width: 1024px) 66vw, 100vw" className="absolute inset-0 size-full" />
          </div>
          <p data-reveal className="bg-ivory p-5 text-body lg:absolute lg:right-0 lg:top-0 lg:w-80">
            Cada visita se coordina con tiempo, con la información a mano y sin apuros. Si algo de la propiedad no cierra, te lo vamos a decir.
          </p>
        </div>
        <div className="flex flex-col gap-6 lg:col-span-4">
          <div data-reveal className="flex aspect-[3/2] items-end bg-sand lg:aspect-auto lg:h-[62%]">
            <RegionSketch className="w-full" />
          </div>
          <dl data-reveal className="grid grid-cols-2 gap-x-6 gap-y-5 text-small">
            <div>
              <dt className="text-olive-ink">Zona</dt>
              <dd className="mt-1 font-semibold">Gran Tucumán y San Javier</dd>
            </div>
            <div>
              <dt className="text-olive-ink">Atención</dt>
              <dd className="mt-1 font-semibold">Con cita previa</dd>
            </div>
            <div>
              <dt className="text-olive-ink">Horario</dt>
              <dd className="mt-1 font-semibold">Lun. a vie., 9 a 18 h</dd>
            </div>
            <div>
              <dt className="text-olive-ink">Hora en Tucumán</dt>
              <dd className="mt-1 font-semibold">
                <LocalTime />
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

import { Link } from 'react-router'
import { nav, site } from '@/config/site'
import { Wordmark } from './Header'
import { getLenis } from '@/lib/motion'

export function Footer() {
  const [user, domain] = site.email.split('@')
  return (
    <footer className="on-dark relative bg-forest text-ivory">
      <div className="frame flex min-h-[86svh] flex-col pt-10 pb-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <Wordmark tone="light" />
            <p className="mt-5 max-w-[34ch] text-small text-ivory/85">
              Casas, departamentos, dúplex, terrenos y locales en Yerba Buena, San Miguel de Tucumán, Tafí Viejo y San Javier.
            </p>
          </div>
          <div className="text-small text-ivory/85 md:col-span-3">
            <p className="text-sand">Atención</p>
            <p className="mt-2">{site.hours}</p>
            <p>Con cita previa · {site.region}</p>
          </div>
          <nav aria-label="Pie de página" className="text-small md:col-span-3">
            <p className="text-sand">Navegación</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
              {nav.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="text-link">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/favoritos" className="text-link">
                  Favoritos
                </Link>
              </li>
            </ul>
          </nav>
          <div className="text-small md:col-span-2 md:text-right">
            <button
              type="button"
              className="text-link"
              onClick={() => {
                const lenis = getLenis()
                if (lenis) lenis.scrollTo(0)
                else window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
              }}
            >
              Volver arriba
            </button>
          </div>
        </div>

        <div className="mt-auto pt-24">
          <p className="text-small text-sand">Escribinos</p>
          <a
            href={`mailto:${site.email}`}
            className="group mt-2 block font-display leading-[0.92] tracking-[-0.03em] text-ivory transition-colors hover:text-sand"
            style={{ fontSize: 'clamp(2.6rem, 10.4vw, 10rem)' }}
          >
            <span className="block">{user}</span>
            <span className="block">@{domain}</span>
          </a>
          <p className="mt-6 text-small text-ivory/80">
            Dirección de correo y teléfono {site.phoneDisplay} de demostración.
          </p>
        </div>

        <div className="mt-12 grid gap-4 text-small text-ivory/85 md:grid-cols-3 md:items-end">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="text-link">
                  {s.label}
                  <span className="sr-only"> (red social de demostración, abre en otra pestaña)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="md:text-center">
            <a href={site.credits.href} target="_blank" rel="noreferrer" className="text-link">
              {site.credits.label}
            </a>
          </p>
          <p className="md:text-right">
            <Link to="/creditos" className="text-link">
              Créditos fotográficos
            </Link>{' '}
            · Tucumán, {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  )
}

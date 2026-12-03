import { ButtonLink } from '@/components/ui/Button'
import { useSeo } from '@/hooks/useSeo'
import { Link } from 'react-router'

export default function NotFoundPage({ message = 'La página que buscás no existe o cambió de lugar.' }: { message?: string }) {
  useSeo({ title: 'Página no encontrada', description: message, noindex: true })
  return (
    <section aria-labelledby="nf-title" className="frame grid min-h-[72svh] items-center gap-10 py-20 lg:grid-cols-12">
      <p aria-hidden="true" className="font-display text-[clamp(8rem,26vw,22rem)] leading-[0.8] text-sand lg:col-span-6">
        404
      </p>
      <div className="lg:col-span-5 lg:col-start-8">
        <h1 id="nf-title" className="text-display text-forest">
          Este lugar no existe
        </h1>
        <p className="mt-6 max-w-[40ch] text-lead">{message}</p>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <ButtonLink to="/propiedades" arrow>
            Ver propiedades
          </ButtonLink>
          <Link to="/" className="text-link text-small font-semibold text-forest">
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  )
}

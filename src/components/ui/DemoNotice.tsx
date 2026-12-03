import { useEffect, useRef } from 'react'
import { Info } from 'lucide-react'

interface Props {
  title: string
  summary: [string, string][]
  onReset: () => void
  mailto?: string
}

/**
 * Resultado de un envío en modo demostración. Dice con claridad que no se
 * envió nada y muestra lo que se habría enviado.
 */
export function DemoNotice({ title, summary, onReset, mailto }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div ref={ref} tabIndex={-1} role="status" className="bg-ivory-deep p-6 outline-none sm:p-8">
      <div className="flex items-start gap-3">
        <Info aria-hidden="true" strokeWidth={1.5} className="mt-1 size-5 shrink-0 text-forest" />
        <div>
          <h2 className="font-display text-title leading-[1.05] text-forest">{title}</h2>
          <p className="mt-3 max-w-[56ch] text-body">
            Este sitio es una demostración: <strong>tu solicitud no se envió</strong> a ninguna persona ni servidor. Los datos se validaron correctamente y
            quedan listos para conectarse a un backend.
          </p>
        </div>
      </div>
      <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {summary
          .filter(([, v]) => v.trim())
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-small text-olive-ink">{k}</dt>
              <dd className="mt-0.5 break-words text-body">{v}</dd>
            </div>
          ))}
      </dl>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <button type="button" onClick={onReset} className="text-link text-small font-semibold text-forest">
          Volver al formulario
        </button>
        {mailto && (
          <a href={mailto} className="text-link text-small font-semibold text-forest">
            Preparar el mismo mensaje por correo
          </a>
        )}
      </div>
    </div>
  )
}

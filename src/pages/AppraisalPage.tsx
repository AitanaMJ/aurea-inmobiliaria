import { useRef, useState, type FormEvent } from 'react'
import { Img } from '@/components/ui/Img'
import { Button } from '@/components/ui/Button'
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { pageImages } from '@/data/images'
import { locations } from '@/data/locations'
import { TYPES } from '@/lib/filters'
import { typeLabel } from '@/lib/format'
import { validateAppraisal, type AppraisalField, type AppraisalForm, type Errors } from '@/lib/validation'
import { submitLead, type LeadResult } from '@/services/leadService'
import { useSeo } from '@/hooks/useSeo'
import { useReveal } from '@/hooks/useReveal'
import { site } from '@/config/site'

const EMPTY: AppraisalForm = { fullName: '', phone: '', email: '', propertyType: '', location: '', area: '', comments: '' }

const STEPS = [
  { title: 'Nos contás', text: 'Completás el formulario con los datos básicos. Te llamamos para conocer la propiedad y tus planes.' },
  { title: 'Visitamos', text: 'Recorremos el inmueble con vos, relevamos superficies, estado y entorno.' },
  { title: 'Te entregamos el informe', text: 'Comparamos con operaciones y publicaciones de la zona y te explicamos el valor estimado.' },
]

export default function AppraisalPage() {
  useSeo({
    title: 'Tasaciones',
    description: 'Solicitá la tasación de tu casa, departamento, terreno o local en Tucumán. Visita, análisis de la zona e informe claro del valor estimado.',
  })
  const ref = useRef<HTMLDivElement>(null)
  useReveal(ref)
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<AppraisalForm>(EMPTY)
  const [errors, setErrors] = useState<Errors<AppraisalField>>({})
  const [touched, setTouched] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending'>('idle')
  const [result, setResult] = useState<LeadResult | null>(null)

  const set = (k: AppraisalField) => (e: { target: { value: string } }) => {
    const next = { ...values, [k]: e.target.value }
    setValues(next)
    if (touched) setErrors(validateAppraisal(next))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    const errs = validateAppraisal(values)
    setErrors(errs)
    const firstKey = Object.keys(errs)[0]
    if (firstKey) {
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)
      el?.focus()
      return
    }
    setStatus('sending')
    const res = await submitLead('tasacion', { ...values })
    setStatus('idle')
    setResult(res)
  }

  const errorCount = Object.keys(errors).length
  const locName = locations.find((l) => l.slug === values.location)?.name ?? values.location

  return (
    <div ref={ref}>
      <section aria-labelledby="tas-title" className="frame grid gap-10 pt-[clamp(2.5rem,6vw,5rem)] lg:grid-cols-[minmax(0,38.2fr)_minmax(0,61.8fr)] lg:items-end">
        <div className="lg:pb-6">
          <h1 id="tas-title" data-reveal className="text-display text-forest">
            Tasaciones
          </h1>
          <p data-reveal className="mt-6 max-w-[36ch] text-lead">
            Para propietarios que quieren vender o alquilar con un valor bien fundamentado, desde el primer día.
          </p>
          <a data-reveal href="#formulario" className="text-link mt-8 inline-block text-small font-semibold text-forest">
            Ir al formulario
          </a>
        </div>
        <div className="relative overflow-hidden golden" data-reveal-mask>
          <Img image={pageImages.appraisal} ratio={1.618} priority widths={[640, 960, 1400, 1800]} sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 size-full" />
        </div>
      </section>

      <section aria-labelledby="proceso-title" className="frame mt-[clamp(5rem,10vw,9rem)] grid gap-10 lg:grid-cols-12">
        <h2 id="proceso-title" data-reveal className="text-title text-forest lg:col-span-4">
          Cómo es el proceso
        </h2>
        <ol className="grid gap-4 md:grid-cols-3 lg:col-span-8">
          {STEPS.map((s, i) => (
            <li key={s.title} data-reveal className={`p-6 ${i === 2 ? 'bg-forest text-ivory on-dark' : 'bg-ivory-deep'}`}>
              <h3 className={`font-display text-lead font-medium ${i === 2 ? 'text-sand' : 'text-forest'}`}>{s.title}</h3>
              <p className="mt-3 text-body">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="formulario" aria-labelledby="form-title" className="frame mt-[clamp(5rem,10vw,9rem)] grid scroll-mt-28 gap-10 pb-[clamp(6rem,10vw,9rem)] lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="form-title" data-reveal className="text-title text-forest">
            Pedí tu tasación
          </h2>
          <p data-reveal className="mt-4 max-w-[38ch] text-body">
            Completá los datos y te contactamos para coordinar la visita. Todos los campos son obligatorios salvo los comentarios.
          </p>
          <p data-reveal className="mt-6 bg-sand-soft p-4 text-small">
            Modo demostración: el formulario valida los datos pero no los envía. Está listo para conectarse a un servicio real mediante la variable
            <code className="mx-1 font-mono">VITE_LEADS_ENDPOINT</code>.
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {result?.status === 'demo' ? (
            <DemoNotice
              title="Solicitud validada, sin enviar"
              onReset={() => setResult(null)}
              mailto={`mailto:${site.email}?subject=${encodeURIComponent('Solicitud de tasación')}&body=${encodeURIComponent(
                `Nombre: ${values.fullName}\nTeléfono: ${values.phone}\nCorreo: ${values.email}\nTipo: ${values.propertyType}\nUbicación: ${locName}\nSuperficie: ${values.area} m²\n\n${values.comments}`,
              )}`}
              summary={[
                ['Nombre y apellido', values.fullName],
                ['Teléfono', values.phone],
                ['Correo electrónico', values.email],
                ['Tipo de propiedad', typeLabel[values.propertyType as keyof typeof typeLabel] ?? values.propertyType],
                ['Ubicación', locName],
                ['Superficie aproximada', `${values.area} m²`],
                ['Comentarios', values.comments],
              ]}
            />
          ) : result?.status === 'sent' ? (
            <div role="status" className="bg-ivory-deep p-8">
              <h2 className="font-display text-title text-forest">Recibimos tu solicitud</h2>
              <p className="mt-3 text-body">Te vamos a contactar dentro de las próximas 48 horas hábiles.</p>
            </div>
          ) : (
            <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-x-8 gap-y-7 sm:grid-cols-2" aria-describedby={errorCount ? 'form-errors' : undefined}>
              {touched && errorCount > 0 && (
                <p id="form-errors" role="alert" className="bg-[#f3e2dc] p-4 text-small font-semibold text-[#8a2c1d] sm:col-span-2">
                  {errorCount === 1 ? 'Hay 1 campo para revisar.' : `Hay ${errorCount} campos para revisar.`}
                </p>
              )}
              {result?.status === 'error' && (
                <p role="alert" className="bg-[#f3e2dc] p-4 text-small font-semibold text-[#8a2c1d] sm:col-span-2">
                  {result.message}
                </p>
              )}
              <div className="sm:col-span-2">
                <TextField label="Nombre y apellido" name="fullName" autoComplete="name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
              </div>
              <TextField label="Teléfono" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="381 000-0000" value={values.phone} onChange={set('phone')} error={errors.phone} />
              <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" value={values.email} onChange={set('email')} error={errors.email} />
              <SelectField label="Tipo de propiedad" name="propertyType" value={values.propertyType} onChange={set('propertyType')} error={errors.propertyType}>
                <option value="">Elegí una opción</option>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {typeLabel[t]}
                  </option>
                ))}
              </SelectField>
              <SelectField label="Ubicación" name="location" value={values.location} onChange={set('location')} error={errors.location}>
                <option value="">Elegí una opción</option>
                {locations.map((l) => (
                  <option key={l.slug} value={l.slug}>
                    {l.name}
                  </option>
                ))}
                <option value="otra">Otra zona de Tucumán</option>
              </SelectField>
              <TextField
                label="Superficie aproximada (m²)"
                name="area"
                inputMode="numeric"
                placeholder="Ej.: 180"
                value={values.area}
                onChange={set('area')}
                error={errors.area}
                hint="Cubierta o total, lo que tengas a mano."
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Comentarios adicionales"
                  name="comments"
                  optional
                  maxLength={1000}
                  value={values.comments}
                  onChange={set('comments')}
                  error={errors.comments}
                  hint={`Estado, mejoras, plazos o lo que quieras contarnos. ${values.comments.length}/1000`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
                <Button type="submit" arrow disabled={status === 'sending'} className="min-h-14 min-w-64 justify-between">
                  {status === 'sending' ? 'Validando…' : 'Solicitar tasación'}
                </Button>
                <p className="text-small text-ink/75">Demo: no se envía ningún dato.</p>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

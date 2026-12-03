import { useRef, useState, type FormEvent } from 'react'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { Img } from '@/components/ui/Img'
import { Button } from '@/components/ui/Button'
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { pageImages } from '@/data/images'
import { validateContact, type ContactField, type ContactForm, type Errors } from '@/lib/validation'
import { submitLead, type LeadResult } from '@/services/leadService'
import { whatsappUrl } from '@/lib/whatsapp'
import { useSeo } from '@/hooks/useSeo'
import { useReveal } from '@/hooks/useReveal'
import { site } from '@/config/site'

const EMPTY: ContactForm = { fullName: '', email: '', phone: '', reason: '', message: '' }
const REASONS = ['Quiero comprar', 'Quiero alquilar', 'Quiero vender', 'Quiero poner en alquiler', 'Otra consulta']

export default function ContactPage() {
  useSeo({ title: 'Contacto', description: 'Escribinos por WhatsApp, correo o formulario. Atención personalizada con cita previa en Tucumán.' })
  const ref = useRef<HTMLDivElement>(null)
  useReveal(ref)
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<ContactForm>(EMPTY)
  const [errors, setErrors] = useState<Errors<ContactField>>({})
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<LeadResult | null>(null)

  const set = (k: ContactField) => (e: { target: { value: string } }) => {
    const next = { ...values, [k]: e.target.value }
    setValues(next)
    if (touched) setErrors(validateContact(next))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    const errs = validateContact(values)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true)
    setResult(await submitLead('contacto', { ...values }))
    setSending(false)
  }

  const channels = [
    { icon: MessageCircle, label: 'WhatsApp', value: site.phoneDisplay, href: whatsappUrl('Hola, ÁUREA. Quiero hacer una consulta.') },
    { icon: Mail, label: 'Correo', value: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: 'Teléfono', value: site.phoneDisplay, href: `tel:+${site.whatsapp}` },
  ]
  const errorCount = Object.keys(errors).length

  return (
    <div ref={ref} className="pb-[clamp(6rem,10vw,9rem)]">
      <section aria-labelledby="contacto-title" className="frame grid gap-10 pt-[clamp(2.5rem,6vw,5rem)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 id="contacto-title" data-reveal className="text-display text-forest">
            Contacto
          </h1>
          <p data-reveal className="mt-6 max-w-[34ch] text-lead">
            Contanos qué estás buscando. Te respondemos en horario de atención y coordinamos una cita si hace falta.
          </p>
          <ul className="mt-10 flex flex-col gap-3">
            {channels.map(({ icon: Icon, label, value, href }) => (
              <li key={label} data-reveal>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="group flex items-center gap-4 bg-ivory-deep p-4 transition-colors hover:bg-sand-soft"
                >
                  <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 text-forest" />
                  <span className="flex flex-col">
                    <span className="text-small text-olive-ink">{label}</span>
                    <span className="font-semibold text-forest">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p data-reveal className="mt-4 text-small text-ink/75">
            Datos de contacto de demostración. {site.hours}.
          </p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="relative mb-12 overflow-hidden golden" data-reveal-mask>
            <Img image={pageImages.contact} ratio={1.618} priority widths={[640, 960, 1400]} sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 size-full" />
          </div>
          {result?.status === 'demo' ? (
            <DemoNotice
              title="Mensaje validado, sin enviar"
              onReset={() => setResult(null)}
              mailto={`mailto:${site.email}?subject=${encodeURIComponent(values.reason)}&body=${encodeURIComponent(values.message)}`}
              summary={[
                ['Nombre', values.fullName],
                ['Correo electrónico', values.email],
                ['Teléfono', values.phone],
                ['Motivo', values.reason],
                ['Mensaje', values.message],
              ]}
            />
          ) : (
            <form ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby="form-contacto" className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              <h2 id="form-contacto" className="text-title text-forest sm:col-span-2">
                Escribinos
              </h2>
              {touched && errorCount > 0 && (
                <p role="alert" className="bg-[#f3e2dc] p-4 text-small font-semibold text-[#8a2c1d] sm:col-span-2">
                  {errorCount === 1 ? 'Hay 1 campo para revisar.' : `Hay ${errorCount} campos para revisar.`}
                </p>
              )}
              {result?.status === 'error' && (
                <p role="alert" className="bg-[#f3e2dc] p-4 text-small font-semibold text-[#8a2c1d] sm:col-span-2">
                  {result.message}
                </p>
              )}
              <TextField label="Nombre" name="fullName" autoComplete="name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
              <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
              <TextField label="Teléfono" name="phone" type="tel" optional autoComplete="tel" value={values.phone} onChange={set('phone')} error={errors.phone} />
              <SelectField label="Motivo" name="reason" value={values.reason} onChange={set('reason')} error={errors.reason}>
                <option value="">Elegí una opción</option>
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </SelectField>
              <div className="sm:col-span-2">
                <TextAreaField label="Mensaje" name="message" value={values.message} onChange={set('message')} error={errors.message} maxLength={1500} />
              </div>
              <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
                <Button type="submit" arrow disabled={sending} className="min-h-14 min-w-56 justify-between">
                  {sending ? 'Validando…' : 'Enviar consulta'}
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

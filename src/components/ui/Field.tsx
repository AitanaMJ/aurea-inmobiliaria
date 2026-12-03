import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface BaseProps {
  label: string
  error?: string
  hint?: string
  optional?: boolean
}

function Wrapper({ label, error, hint, optional, id, children }: BaseProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-small text-olive-ink">
        <span>{label}</span>
        {optional && <span className="text-ink/70">Opcional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-small font-semibold text-[#8a2c1d]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-small text-ink/75">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

const describedBy = (id: string, error?: string, hint?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined)

export function TextField({ label, error, hint, optional, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} optional={optional}>
      <input id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} required={!optional} {...rest} />
    </Wrapper>
  )
}

export function SelectField({ label, error, hint, optional, children, ...rest }: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} optional={optional}>
      <select id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} required={!optional} {...rest}>
        {children}
      </select>
    </Wrapper>
  )
}

export function TextAreaField({ label, error, hint, optional, ...rest }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} optional={optional}>
      <textarea id={id} rows={4} className="field min-h-28 resize-y" aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)} required={!optional} {...rest} />
    </Wrapper>
  )
}

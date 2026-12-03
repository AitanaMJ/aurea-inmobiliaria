import { useId } from 'react'

interface Option<T extends string> {
  value: T
  label: string
}

interface Props<T extends string> {
  legend: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

/** Grupo de opciones excluyentes con radios nativos (accesible con flechas). */
export function Segmented<T extends string>({ legend, options, value, onChange, className = '' }: Props<T>) {
  const name = useId()
  return (
    <fieldset className={className}>
      <legend className="mb-2 text-small text-olive-ink">{legend}</legend>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span className="inline-flex min-h-10 min-w-10 items-center justify-center bg-ivory-deep px-3.5 text-small font-semibold text-forest transition-[background-color,color,transform] duration-150 hover:bg-sand-soft active:scale-[0.97] peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

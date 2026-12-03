import { Link, type LinkProps } from 'react-router'
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react'

type Variant = 'solid' | 'ivory' | 'quiet'

const base =
  'group/btn relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden px-7 text-small font-semibold tracking-[0.01em] transition-[background-color,color,transform] duration-200 ease-[var(--ease-out-quart)] active:scale-[0.97] active:duration-100 disabled:pointer-events-none disabled:opacity-50 select-none'

const variants: Record<Variant, string> = {
  solid: 'bg-forest text-ivory hover:bg-ink',
  ivory: 'bg-ivory text-forest hover:bg-sand on-dark',
  quiet: 'bg-ivory-deep text-forest hover:bg-sand-soft',
}

export const buttonClass = (variant: Variant = 'solid', extra = '') => `${base} ${variants[variant]} ${extra}`

/** La flecha se desliza: sale por la derecha y vuelve a entrar por la izquierda. */
export function Arrow() {
  return (
    <span aria-hidden="true" className="relative inline-block h-[1em] w-[1.1em] overflow-hidden">
      <svg viewBox="0 0 18 12" className="absolute inset-0 m-auto w-full transition-transform duration-350 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-[130%] motion-reduce:transition-none" fill="none">
        <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <svg viewBox="0 0 18 12" className="absolute inset-0 m-auto w-full -translate-x-[130%] transition-transform duration-350 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-0 motion-reduce:transition-none" fill="none">
        <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </span>
  )
}

interface CommonProps {
  variant?: Variant
  arrow?: boolean
  children: ReactNode
  className?: string
}

export function Button({ variant, arrow, children, className = '', ...rest }: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={buttonClass(variant, className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </button>
  )
}

export function ButtonLink({ variant, arrow, children, className = '', ...rest }: CommonProps & LinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </Link>
  )
}

export function ButtonAnchor({ variant, arrow, children, className = '', ...rest }: CommonProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={buttonClass(variant, className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </a>
  )
}

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Heart } from 'lucide-react'
import { nav, site } from '@/config/site'
import { useFavorites } from '@/hooks/useFavorites'
import { DUR, EASE, gsap, lockScroll, reducedMotion, unlockScroll } from '@/lib/motion'

export function Wordmark({ className = '', tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={`flex items-baseline gap-2.5 leading-none ${tone === 'light' ? 'text-ivory' : 'text-forest'} ${className}`}>
      <span className="font-display text-[1.875rem] font-medium tracking-[0.08em]">ÁUREA</span>
      <span className={`hidden text-small sm:inline ${tone === 'light' ? 'text-sand' : 'text-olive-ink'}`}>Bienes Raíces</span>
    </span>
  )
}

function FavoritesLink({ onDark = false }: { onDark?: boolean }) {
  const { ids } = useFavorites()
  const count = ids.length
  return (
    <NavLink
      to="/favoritos"
      aria-label={count ? `Favoritos (${count} guardadas)` : 'Favoritos'}
      className={({ isActive }) =>
        `group relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-small font-semibold transition-colors ${
          onDark ? 'text-ivory hover:text-sand' : isActive ? 'text-forest' : 'text-ink hover:text-forest'
        }`
      }
    >
      <Heart aria-hidden="true" strokeWidth={1.5} className={`size-5 ${count ? 'fill-current' : ''}`} />
      <span className="hidden lg:inline">Favoritos</span>
      <span
        aria-hidden="true"
        key={count}
        className={`tabular min-w-5 text-center motion-safe:animate-[count-pop_.45s_cubic-bezier(.34,1.56,.64,1)] ${count ? '' : 'invisible'}`}
      >
        {count}
      </span>
    </NavLink>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const panelRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Se esconde al bajar y vuelve al subir: la página queda libre para las fotos.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      if (Math.abs(y - last) < 6) return
      setHidden(y > last && y > 240)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Cerrar al navegar (la transición de página cubre el corte)
  useEffect(() => setOpen(false), [pathname])

  // Cierre con salida animada: el panel se recoge hacia arriba, por donde entró.
  const closeMenu = useCallback((returnFocus = true) => {
    const panel = panelRef.current
    const done = () => {
      setOpen(false)
      if (returnFocus) toggleRef.current?.focus()
    }
    if (!panel || reducedMotion()) return done()
    gsap.to(panel, { clipPath: 'inset(0 0 100% 0)', duration: 0.4, ease: 'power3.inOut', onComplete: done })
  }, [])

  // Menú móvil: bloqueo de scroll, Escape, trampa de foco y animación
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    if (!open) return
    lockScroll()
    const links = panel.querySelectorAll<HTMLElement>('[data-menu-item]')
    let tl: gsap.core.Timeline | undefined
    if (!reducedMotion()) {
      tl = gsap.timeline()
      tl.fromTo(panel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: EASE.inOut })
      tl.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: DUR.reveal, ease: EASE.out, stagger: 0.06 }, '-=0.35')
    }
    const first = panel.querySelector<HTMLElement>('a, button')
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
      if (e.key === 'Tab') {
        const focusables = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button'))
        const firstEl = focusables[0]
        const lastEl = focusables.at(-1)
        if (!firstEl || !lastEl) return
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          firstEl.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      tl?.kill()
      document.removeEventListener('keydown', onKey)
      unlockScroll()
    }
  }, [open, closeMenu])

  return (
    <>
      <header
        data-hidden={hidden && !open}
        className={`sticky top-0 z-50 bg-ivory transition-[transform,background-color] duration-400 ease-[var(--ease-out-expo)] data-[hidden=true]:-translate-y-full ${scrolled ? 'bg-ivory/[.97]' : ''}`}
      >
        <div className="frame flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link to="/" aria-label={`${site.fullName}, ir al inicio`} className="-m-2 p-2">
            <Wordmark />
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative px-3 py-2 text-small font-semibold transition-colors after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:bg-current after:transition-transform after:duration-300 after:ease-[var(--ease-out-expo)] ${
                    isActive ? 'text-forest after:scale-x-100' : 'text-ink hover:text-forest after:scale-x-0 hover:after:scale-x-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <FavoritesLink />
            <button
              ref={toggleRef}
              type="button"
              className="group -mr-2 inline-flex min-h-11 items-center gap-3 px-2 text-small font-semibold text-forest lg:hidden"
              aria-expanded={open}
              aria-controls="menu-movil"
              onClick={() => (open ? closeMenu(false) : setOpen(true))}
            >
              <span>Menú</span>
              <span aria-hidden="true" className="relative block h-3 w-6">
                <span className="absolute left-0 top-0 h-[1.5px] w-full bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
                <span className="absolute bottom-0 left-0 h-[1.5px] w-2/3 bg-current transition-[width] duration-300 group-hover:w-full" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-movil"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        hidden={!open}
        className="on-dark fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-forest text-ivory lg:hidden"
      >
        <div className="frame flex h-[var(--header-h)] shrink-0 items-center justify-between">
          <Link to="/" className="-m-2 p-2" onClick={() => setOpen(false)}>
            <Wordmark tone="light" />
          </Link>
          <button
            type="button"
            onClick={() => closeMenu()}
            className="-mr-2 inline-flex min-h-11 items-center px-2 text-small font-semibold"
          >
            Cerrar
          </button>
        </div>
        <nav aria-label="Menú móvil" className="frame flex flex-1 flex-col justify-center py-10">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.to} className="overflow-hidden">
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  data-menu-item
                  className={({ isActive }) =>
                    `block py-1 font-display text-[clamp(2.75rem,12vw,4.5rem)] leading-[1.05] transition-colors ${isActive ? 'text-sand' : 'hover:text-sand'}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="overflow-hidden">
              <NavLink to="/favoritos" data-menu-item className="block py-1 font-display text-[clamp(2.75rem,12vw,4.5rem)] leading-[1.05] hover:text-sand">
                Favoritos
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className="frame shrink-0 pb-8 text-small text-sand">
          <p>{site.hours}</p>
          <p>{site.region}</p>
        </div>
      </div>
    </>
  )
}

import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'
import { EASE, gsap, reducedMotion, ScrollTrigger, scrollToTop, startSmoothScroll } from '@/lib/motion'

export function Layout() {
  const { pathname, hash } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    startSmoothScroll()
  }, [])

  // Transición entre páginas: la nueva página entra con un velo marfil que se retira.
  useLayoutEffect(() => {
    if (!hash) scrollToTop()
    const main = mainRef.current
    if (first.current) {
      first.current = false
      return
    }
    // Llevar el foco al contenido nuevo para lectores de pantalla y teclado
    main?.focus({ preventScroll: true })
    if (!main || reducedMotion()) {
      ScrollTrigger.refresh()
      return
    }
    const tween = gsap.fromTo(
      main,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.45, ease: EASE.out, clearProps: 'transform,opacity', onComplete: () => ScrollTrigger.refresh() },
    )
    return () => {
      tween.kill()
    }
  }, [pathname, hash])

  return (
    <>
      <a
        href="#contenido"
        className="fixed left-4 top-3 z-[80] -translate-y-24 bg-forest px-4 py-3 text-small font-semibold text-ivory transition-transform focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" ref={mainRef} tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

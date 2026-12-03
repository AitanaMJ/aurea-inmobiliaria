import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

/** Curvas y duraciones compartidas: todo el sitio se mueve con el mismo carácter. */
export const EASE = {
  out: 'expo.out',
  soft: 'power3.out',
  inOut: 'power3.inOut',
} as const

export const DUR = {
  micro: 0.18,
  base: 0.6,
  reveal: 0.9,
  mask: 1.2,
} as const

export const reducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null
let lockCount = 0

/**
 * Desplazamiento suave sólo en dispositivos con puntero fino y movimiento permitido.
 * En táctiles se respeta el scroll nativo del sistema.
 */
export function startSmoothScroll(): Lenis | null {
  if (lenis || reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return lenis
  lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4), wheelMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = (): Lenis | null => lenis

/** Bloquea el scroll de fondo (menú, filtros, visor). Admite llamadas anidadas. */
export function lockScroll() {
  lockCount += 1
  if (lockCount === 1) {
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.documentElement.style.setProperty('--scrollbar-comp', `${scrollbar}px`)
    document.body.style.overflow = 'hidden'
    document.body.style.paddingRight = `${scrollbar}px`
    lenis?.stop()
  }
}

export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    document.body.style.overflow = ''
    document.body.style.paddingRight = ''
    lenis?.start()
  }
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)
}

export { gsap, ScrollTrigger }

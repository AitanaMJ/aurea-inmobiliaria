import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { PropertyCard } from '@/components/property/PropertyCard'
import { FilterPanel } from '@/components/search/FilterPanel'
import { Button } from '@/components/ui/Button'
import { usePropertyFilters } from '@/hooks/usePropertyFilters'
import { useSeo } from '@/hooks/useSeo'
import { activeFilterCount, groupByPrice, SORTS } from '@/lib/filters'
import { formatMoney, operationLabel, plural, typeLabel, typeLabelPlural } from '@/lib/format'
import { locationBySlug } from '@/data/locations'
import { propertyService } from '@/services/propertyService'
import { EASE, gsap, lockScroll, reducedMotion, unlockScroll } from '@/lib/motion'
import type { PropertyFilters, SortOption } from '@/types/property'

interface Chip {
  key: string
  label: string
  clear: Partial<PropertyFilters>
}

function chipsFor(f: PropertyFilters): Chip[] {
  const chips: Chip[] = []
  if (f.operation) chips.push({ key: 'op', label: operationLabel[f.operation], clear: { operation: undefined } })
  if (f.type) chips.push({ key: 'type', label: typeLabel[f.type], clear: { type: undefined } })
  if (f.location) chips.push({ key: 'loc', label: locationBySlug(f.location).name, clear: { location: undefined } })
  if (f.currency) chips.push({ key: 'cur', label: `Precio en ${f.currency}`, clear: { currency: undefined } })
  if (f.currency && f.minPrice !== undefined) chips.push({ key: 'min', label: `Desde ${formatMoney(f.minPrice, f.currency)}`, clear: { minPrice: undefined } })
  if (f.currency && f.maxPrice !== undefined) chips.push({ key: 'max', label: `Hasta ${formatMoney(f.maxPrice, f.currency)}`, clear: { maxPrice: undefined } })
  if (f.bedrooms) chips.push({ key: 'bed', label: `${f.bedrooms}+ dormitorios`, clear: { bedrooms: undefined } })
  if (f.bathrooms) chips.push({ key: 'bath', label: `${f.bathrooms}+ baños`, clear: { bathrooms: undefined } })
  if (f.minArea) chips.push({ key: 'area', label: `Desde ${f.minArea.toLocaleString('es-AR')} m²`, clear: { minArea: undefined } })
  return chips
}

function pageTitle(f: PropertyFilters): string {
  const what = f.type ? typeLabelPlural[f.type] : 'Propiedades'
  const op = f.operation === 'venta' ? ' en venta' : f.operation === 'alquiler' ? ' en alquiler' : ''
  const where = f.location ? ` en ${locationBySlug(f.location).name}` : ''
  return `${what}${op}${where}`
}

export default function CatalogPage() {
  const { filters, update, reset } = usePropertyFilters()
  const results = useMemo(() => propertyService.search(filters), [filters])
  const groups = useMemo(() => (filters.sort === 'recientes' ? null : groupByPrice(results)), [filters.sort, results])
  const active = activeFilterCount(filters)
  const chips = chipsFor(filters)
  const title = pageTitle(filters)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useSeo({
    title,
    description: `${plural(results.length, 'propiedad', 'propiedades')} en Tucumán. Filtrá por operación, tipo, ubicación, precio, dormitorios, baños y superficie.`,
  })

  // Transición al cambiar filtros: las tarjetas nuevas suben con un leve escalonado.
  const filterKey = JSON.stringify(filters)
  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid || reducedMotion()) return
    const cards = grid.querySelectorAll('article')
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 10 },
      // Se filtra decenas de veces por sesión: rápido, y el escalonado total nunca pasa de ~240ms.
      { opacity: 1, y: 0, duration: 0.35, ease: EASE.out, stagger: { amount: Math.min(0.24, cards.length * 0.03) }, overwrite: true },
    )
    return () => {
      tween.kill()
    }
  }, [filterKey])

  // Cierre del cajón: baja por el mismo borde por el que subió.
  const closeDrawer = () => {
    const panel = drawerRef.current
    if (!panel || reducedMotion()) return setDrawerOpen(false)
    gsap.to(panel, { yPercent: 100, duration: 0.28, ease: 'power2.out', onComplete: () => setDrawerOpen(false) })
    gsap.to(panel.previousElementSibling, { opacity: 0, duration: 0.28 })
  }

  // Cajón de filtros en el teléfono
  useEffect(() => {
    const panel = drawerRef.current
    if (!drawerOpen || !panel) return
    lockScroll()
    if (!reducedMotion()) {
      gsap.fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: EASE.out })
      gsap.fromTo(panel.previousElementSibling, { opacity: 0 }, { opacity: 1, duration: 0.3 })
    }
    panel.querySelector<HTMLElement>('button, input, select')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer()
      if (e.key === 'Tab' && panel) {
        const f = Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select'))
        const first = f[0]
        const last = f.at(-1)
        if (!first || !last) return
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      unlockScroll()
      openerRef.current?.focus()
    }
  }, [drawerOpen])

  const renderGrid = (items: typeof results, offset = 0) => (
    <div className="grid gap-x-[var(--gutter)] gap-y-14 sm:grid-cols-2 2xl:grid-cols-3">
      {items.map((p, i) => (
        <PropertyCard key={p.id} property={p} priority={offset + i < 2} sizes="(min-width: 1536px) 25vw, (min-width: 1024px) 36vw, (min-width: 640px) 50vw, 100vw" />
      ))}
    </div>
  )

  return (
    <div className="frame pt-[clamp(2.5rem,6vw,5rem)] pb-[clamp(6rem,10vw,9rem)]">
      <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <h1 className="text-display text-forest">{title}</h1>
          <p className="mt-4 text-lead" aria-live="polite">
            {plural(results.length, 'propiedad encontrada', 'propiedades encontradas')}
          </p>
        </div>
        <div className="flex items-end gap-3 lg:col-span-4 lg:justify-end">
          <button
            ref={openerRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-12 items-center gap-2 bg-forest px-5 text-small font-semibold text-ivory lg:hidden"
            aria-haspopup="dialog"
          >
            <SlidersHorizontal aria-hidden="true" strokeWidth={1.6} className="size-4" />
            Filtros{active ? ` (${active})` : ''}
          </button>
          <div className="min-w-0 flex-1 lg:max-w-60">
            <label htmlFor="orden" className="text-small text-olive-ink">
              Ordenar por
            </label>
            <select id="orden" className="field" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortOption })}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {chips.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="sr-only">Filtros activos:</span>
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => update(c.clear)}
              className="group inline-flex min-h-10 items-center gap-2 bg-ivory-deep px-3.5 text-small font-semibold text-forest transition-[background-color,transform] duration-150 hover:bg-sand-soft active:scale-[0.97]"
              aria-label={`Quitar filtro: ${c.label}`}
            >
              {c.label}
              <X aria-hidden="true" strokeWidth={1.8} className="size-3.5 transition-transform group-hover:rotate-90" />
            </button>
          ))}
          <button type="button" onClick={reset} className="text-link ml-2 text-small font-semibold text-forest">
            Limpiar filtros
          </button>
        </div>
      )}

      <div className="mt-12 grid gap-[var(--gutter)] lg:grid-cols-[18.5rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
        <aside aria-labelledby="filtros-title" className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+1.5rem)] bg-ivory-deep p-6">
            <div className="mb-6 flex items-baseline justify-between">
              <h2 id="filtros-title" className="font-display text-lead font-medium text-forest">
                Filtrar
              </h2>
              {active > 0 && (
                <button type="button" onClick={reset} className="text-link text-small font-semibold text-forest">
                  Limpiar
                </button>
              )}
            </div>
            <FilterPanel filters={filters} update={update} />
          </div>
        </aside>

        <section aria-label="Resultados" ref={gridRef}>
          {results.length === 0 ? (
            <div className="flex min-h-[50svh] flex-col items-start justify-center bg-ivory-deep p-8 sm:p-12">
              <h2 className="text-title text-forest">Ninguna propiedad coincide</h2>
              <p className="mt-4 max-w-[52ch] text-body">
                Probá quitar algún filtro o ampliar el rango de precio. Si buscás algo puntual que no está publicado, escribinos: muchas propiedades se
                ofrecen antes de llegar al catálogo.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button onClick={reset}>Limpiar filtros</Button>
              </div>
            </div>
          ) : groups ? (
            <div className="flex flex-col gap-20">
              {groups.map((g, gi) => (
                <div key={g.key}>
                  <h2 className="mb-8 flex flex-wrap items-baseline gap-x-4 font-display text-title text-forest">
                    {g.operation === 'venta' ? 'Venta' : 'Alquiler mensual'} en {g.currency === 'USD' ? 'dólares' : 'pesos'}
                    <span className="font-sans text-small text-ink/75">{plural(g.items.length, 'propiedad', 'propiedades')}</span>
                  </h2>
                  {renderGrid(g.items, gi * 10)}
                </div>
              ))}
              {groups.length > 1 && (
                <p className="text-small text-ink/75">Cada grupo se ordena por separado: no comparamos dólares con pesos ni precios de venta con alquileres mensuales.</p>
              )}
            </div>
          ) : (
            renderGrid(results)
          )}
        </section>
      </div>

      {/* Cajón de filtros (teléfono y tablet) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[65] lg:hidden" role="dialog" aria-modal="true" aria-labelledby="cajon-title">
          <button type="button" aria-label="Cerrar filtros" className="absolute inset-0 bg-ink/50" onClick={closeDrawer} />
          <div ref={drawerRef} className="absolute inset-x-0 bottom-0 flex max-h-[92svh] flex-col bg-ivory">
            <div className="frame flex min-h-16 shrink-0 items-center justify-between bg-ivory-deep">
              <h2 id="cajon-title" className="font-display text-lead font-medium text-forest">
                Filtrar propiedades
              </h2>
              <button type="button" onClick={closeDrawer} className="-mr-2 inline-flex min-h-11 items-center px-2 text-small font-semibold text-forest">
                Cerrar
              </button>
            </div>
            <div className="frame flex-1 overflow-y-auto overscroll-contain py-6">
              <FilterPanel filters={filters} update={update} />
            </div>
            <div className="frame flex shrink-0 items-center gap-4 bg-ivory-deep py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={reset} className="text-link text-small font-semibold text-forest" disabled={active === 0}>
                Limpiar
              </button>
              <Button className="flex-1" onClick={closeDrawer}>
                Ver {plural(results.length, 'propiedad', 'propiedades')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

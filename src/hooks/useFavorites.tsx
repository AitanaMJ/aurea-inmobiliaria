import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export const FAVORITES_KEY = 'aurea:favoritos'

interface FavoritesValue {
  ids: string[]
  has: (id: string) => boolean
  toggle: (id: string) => boolean
  remove: (id: string) => void
  clear: () => void
}

const FavoritesContext = createContext<FavoritesValue | null>(null)

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function write(ids: string[]) {
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids))
  } catch {
    // Modo privado o almacenamiento lleno: los favoritos viven sólo en memoria.
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(read)

  // Sincroniza entre pestañas
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === FAVORITES_KEY) setIds(read())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((next: (prev: string[]) => string[]) => {
    setIds((prev) => {
      const value = next(prev)
      write(value)
      return value
    })
  }, [])

  const has = useCallback((id: string) => ids.includes(id), [ids])

  const toggle = useCallback(
    (id: string) => {
      const willAdd = !ids.includes(id)
      update((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
      return willAdd
    },
    [ids, update],
  )

  const remove = useCallback((id: string) => update((prev) => prev.filter((x) => x !== id)), [update])
  const clear = useCallback(() => update(() => []), [update])

  const value = useMemo(() => ({ ids, has, toggle, remove, clear }), [ids, has, toggle, remove, clear])
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites(): FavoritesValue {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites debe usarse dentro de <FavoritesProvider>')
  return ctx
}

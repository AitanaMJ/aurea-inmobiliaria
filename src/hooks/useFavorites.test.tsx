import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { FAVORITES_KEY, FavoritesProvider, useFavorites } from './useFavorites'

const wrapper = ({ children }: { children: ReactNode }) => <FavoritesProvider>{children}</FavoritesProvider>

describe('useFavorites', () => {
  it('guarda, quita y persiste en localStorage', () => {
    const { result } = renderHook(() => useFavorites(), { wrapper })
    act(() => {
      result.current.toggle('p01')
    })
    expect(result.current.has('p01')).toBe(true)
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toEqual(['p01'])
    act(() => {
      result.current.toggle('p01')
    })
    expect(result.current.ids).toEqual([])
  })

  it('lee favoritos previos y tolera datos corruptos', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['p02', 7, 'p03']))
    const { result } = renderHook(() => useFavorites(), { wrapper })
    expect(result.current.ids).toEqual(['p02', 'p03'])
    localStorage.setItem(FAVORITES_KEY, '{no es json')
    const { result: r2 } = renderHook(() => useFavorites(), { wrapper })
    expect(r2.current.ids).toEqual([])
  })
})

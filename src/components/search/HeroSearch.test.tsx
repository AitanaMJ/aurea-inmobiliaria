import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { HeroSearch } from './HeroSearch'

function Where() {
  const l = useLocation()
  return <p data-testid="where">{l.pathname + l.search}</p>
}

describe('HeroSearch', () => {
  it('redirige al catálogo conservando los filtros', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<HeroSearch />} />
          <Route path="/propiedades" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )
    await user.click(screen.getByLabelText('Alquilar'))
    await user.selectOptions(screen.getByLabelText('Tipo de propiedad'), 'departamento')
    await user.selectOptions(screen.getByLabelText('Ubicación'), 'san-miguel-de-tucuman')
    expect(screen.getByText(/propiedades? disponibles?/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Buscar propiedades/ }))
    expect(screen.getByTestId('where').textContent).toBe('/propiedades?operacion=alquiler&tipo=departamento&ubicacion=san-miguel-de-tucuman')
  })
})

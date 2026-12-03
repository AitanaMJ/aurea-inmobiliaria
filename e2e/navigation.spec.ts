import { test, expect } from './fixtures'

test('inicio: título, buscador y redirección con filtros', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Encontrá tu lugar\s*en el mundo\./)
  await expect(page).toHaveTitle(/ÁUREA/)
  const search = page.getByRole('search', { name: 'Buscar propiedades' })
  await search.getByText('Alquilar').click()
  await search.getByLabel('Tipo de propiedad').selectOption('departamento')
  await search.getByRole('button', { name: /Buscar propiedades/ }).click()
  await expect(page).toHaveURL(/\/propiedades\?operacion=alquiler&tipo=departamento/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Departamentos en alquiler')
})

test('explorar por ubicación aplica el filtro', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /San Javier.*propiedad/ }).click()
  await expect(page).toHaveURL(/ubicacion=san-javier/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Propiedades en San Javier')
})

test('404 para rutas inexistentes', async ({ page }) => {
  await page.goto('/no-existe')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Este lugar no existe')
  await page.goto('/propiedades/no-existe')
  await expect(page.getByText('La propiedad que buscás no existe')).toBeVisible()
})

test('SEO por página', async ({ page }) => {
  await page.goto('/tasaciones')
  await expect(page).toHaveTitle('Tasaciones | ÁUREA | Bienes Raíces')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Tasaciones/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/tasaciones$/)
})

test('el pie de página identifica el proyecto demo', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('contentinfo').getByText('Proyecto demo desarrollado por GAP Programming.')).toBeVisible()
})

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`sin desborde horizontal a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/propiedades', '/propiedades/residencia-la-pergola', '/nosotros', '/tasaciones', '/contacto', '/favoritos']) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${path} a ${width}px`).toBeLessThanOrEqual(0)
    }
  })
}

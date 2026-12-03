import { test, expect } from './fixtures'

test.describe('catálogo', () => {
  test('filtros combinables que se guardan en la URL', async ({ page, isMobile }) => {
    test.skip(isMobile, 'en móvil se prueba el cajón')
    await page.goto('/propiedades')
    await expect(page.getByText('18 propiedades encontradas')).toBeVisible()
    const filters = page.getByRole('complementary', { name: 'Filtrar' })
    await filters.getByText('Venta', { exact: true }).click()
    await filters.getByLabel('Ubicación').selectOption('yerba-buena')
    await filters.getByRole('group', { name: 'Dormitorios' }).getByText('3+').click()
    await expect(page).toHaveURL(/operacion=venta/)
    await expect(page).toHaveURL(/ubicacion=yerba-buena/)
    await expect(page).toHaveURL(/dormitorios=3/)
    const count = page.locator('section[aria-label="Resultados"] article')
    await expect(count).toHaveCount(4)
    // Al recargar se conservan
    await page.reload()
    await expect(count).toHaveCount(4)
    // Quitar un filtro desde su chip
    await page.getByRole('button', { name: 'Quitar filtro: 3+ dormitorios' }).click()
    await expect(page).not.toHaveURL(/dormitorios/)
  })

  test('el precio exige moneda y no mezcla USD con ARS', async ({ page, isMobile }) => {
    test.skip(isMobile)
    await page.goto('/propiedades')
    const filters = page.getByRole('complementary', { name: 'Filtrar' })
    await expect(filters.getByLabel(/^Mínimo/)).toBeDisabled()
    await filters.getByText('ARS', { exact: true }).click()
    const max = filters.getByLabel(/^Máximo/)
    await max.fill('700000')
    await max.press('Enter')
    await expect(page).toHaveURL(/moneda=ARS&precioMax=700000/)
    const prices = await page.locator('section[aria-label="Resultados"] article').allInnerTexts()
    expect(prices.length).toBeGreaterThan(0)
    for (const t of prices) expect(t).toContain('ARS')
  })

  test('orden por precio agrupado por moneda y operación', async ({ page }) => {
    await page.goto('/propiedades?orden=menor-precio')
    const headings = page.locator('section[aria-label="Resultados"] h2')
    await expect(headings).toHaveText([/Venta en dólares/, /Alquiler mensual en dólares/, /Alquiler mensual en pesos/])
  })

  test('estado sin resultados y limpieza de filtros', async ({ page }) => {
    await page.goto('/propiedades?tipo=terreno&dormitorios=4')
    await expect(page.getByRole('heading', { name: 'Ninguna propiedad coincide' })).toBeVisible()
    await page.getByRole('button', { name: 'Limpiar filtros' }).first().click()
    await expect(page.getByText('18 propiedades encontradas')).toBeVisible()
  })

  test('filtros en el teléfono (cajón)', async ({ page, isMobile }) => {
    test.skip(!isMobile)
    await page.goto('/propiedades')
    await page.getByRole('button', { name: /^Filtros/ }).click()
    const drawer = page.getByRole('dialog', { name: 'Filtrar propiedades' })
    await expect(drawer).toBeVisible()
    await drawer.getByLabel('Tipo de propiedad').selectOption('casa')
    await drawer.getByRole('button', { name: /^Ver \d+ propiedades?$/ }).click()
    await expect(drawer).toBeHidden()
    await expect(page).toHaveURL(/tipo=casa/)
    await expect(page.getByRole('button', { name: 'Filtros (1)' })).toBeVisible()
  })
})

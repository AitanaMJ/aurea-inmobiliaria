import { test, expect } from './fixtures'

test('detalle: galería, visor, WhatsApp y favoritos', async ({ page }) => {
  await page.goto('/propiedades/casa-lomas-del-cerro')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Casa Lomas del Cerro')
  await expect(page.getByText('USD 485.000').first()).toBeVisible()

  await page.getByRole('button', { name: 'Foto siguiente' }).click()
  await expect(page.getByText('2 / 4').first()).toBeVisible()

  await page.getByRole('button', { name: /^Ampliar foto/ }).click()
  const viewer = page.getByRole('dialog', { name: /Fotos de Casa Lomas del Cerro/ })
  await expect(viewer).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(viewer.getByText('3 / 4')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()

  const wa = page.getByRole('link', { name: /Consultar por WhatsApp/ })
  const href = decodeURIComponent((await wa.getAttribute('href')) ?? '')
  expect(href).toContain('wa.me/')
  expect(href).toContain('Casa Lomas del Cerro')
  expect(href).toContain('AU-101')

  await page.getByRole('button', { name: /Guardar Casa Lomas del Cerro en favoritos/ }).first().click()
  await expect(page.getByText('Guardada en favoritos')).toBeVisible()
  await expect(page.getByRole('complementary', { name: 'Consulta' }).getByRole('button', { pressed: true })).toBeVisible()
})

test('favoritos: guardar desde el catálogo, persistir y quitar', async ({ page }) => {
  await page.goto('/propiedades')
  await page.getByRole('button', { name: 'Guardar Casa del Bosque en favoritos' }).click()
  await page.getByRole('button', { name: 'Guardar Terreno Las Higueras en favoritos' }).click()
  await page.goto('/favoritos')
  await expect(page.getByText('2 propiedades guardadas')).toBeVisible()
  await page.reload()
  await expect(page.locator('main article')).toHaveCount(2)
  await page.getByRole('button', { name: 'Quitar Casa del Bosque de favoritos' }).click()
  await expect(page.getByText('1 propiedad guardada')).toBeVisible()
  await page.getByRole('button', { name: 'Quitar todas' }).click()
  await expect(page.getByRole('heading', { name: 'Guardá lo que te guste' })).toBeVisible()
})

test('favoritos desde la página de inicio', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Guardar Residencia La Pérgola en favoritos' }).click()
  await page.goto('/favoritos')
  await expect(page.getByRole('heading', { name: 'Residencia La Pérgola' })).toBeVisible()
})

import { test, expect } from './fixtures'

test('menú móvil: abre, atrapa el foco, cierra con Escape y navega', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Menú' })
  await toggle.click()
  const menu = page.getByRole('dialog', { name: 'Menú' })
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(toggle).toBeFocused()
  await toggle.click()
  await menu.getByRole('link', { name: 'Nosotros' }).click()
  await expect(page).toHaveURL(/\/nosotros$/)
  await expect(menu).toBeHidden()
})

test('navegación por teclado: saltar al contenido y foco visible', async ({ page, isMobile }) => {
  test.skip(isMobile)
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Saltar al contenido' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Tab')
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)
  expect(outline).not.toBe('none')
})

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' })
  test('todo el contenido queda visible sin animaciones', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Propiedades destacadas' })).toBeVisible()
    const hidden = await page.evaluate(
      () => Array.from(document.querySelectorAll('[data-reveal]')).filter((el) => getComputedStyle(el).opacity === '0').length,
    )
    expect(hidden).toBe(0)
  })
})

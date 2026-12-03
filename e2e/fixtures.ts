import { test as base, expect } from '@playwright/test'

/** Reemplaza fotos remotas y el mapa por placeholders: las pruebas no dependen de la red. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/images\.unsplash\.com|openstreetmap\.org/, (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10"><rect width="16" height="10" fill="#78816b"/></svg>',
      }),
    )
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await use(page)
    expect(errors, 'errores de JavaScript en la página').toEqual([])
  },
})

export { expect }

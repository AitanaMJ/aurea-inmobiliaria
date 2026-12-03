import { test, expect } from './fixtures'

test('tasación: validación, errores y modo demostración', async ({ page }) => {
  await page.goto('/tasaciones')
  const form = page.locator('#formulario form')
  await form.getByRole('button', { name: 'Solicitar tasación' }).click()
  await expect(page.getByRole('alert').first()).toHaveText(/Hay 6 campos para revisar/)
  await expect(form.getByLabel('Nombre y apellido')).toBeFocused()

  await form.getByLabel('Nombre y apellido').fill('Ana Pérez')
  await form.getByLabel('Teléfono').fill('381 555-1234')
  await form.getByLabel('Correo electrónico').fill('ana@correo')
  await expect(page.getByText('El correo no parece válido')).toBeVisible()
  await form.getByLabel('Correo electrónico').fill('ana@correo.com')
  await form.getByLabel('Tipo de propiedad').selectOption('casa')
  await form.getByLabel('Ubicación').selectOption('tafi-viejo')
  await form.getByLabel('Superficie aproximada (m²)').fill('180')
  await form.getByRole('button', { name: 'Solicitar tasación' }).click()

  await expect(page.getByRole('heading', { name: 'Solicitud validada, sin enviar' })).toBeVisible()
  await expect(page.getByText('tu solicitud no se envió')).toBeVisible()
  await expect(page.getByRole('status').getByText('Tafí Viejo', { exact: true })).toBeVisible()
})

test('contacto: demo sin envío', async ({ page }) => {
  await page.goto('/contacto')
  await page.getByLabel('Nombre').fill('Juan')
  await page.getByLabel('Correo electrónico').fill('juan@correo.com')
  await page.getByLabel('Motivo').selectOption('Quiero vender')
  await page.getByLabel('Mensaje').fill('Quiero tasar mi departamento en el centro.')
  await page.getByRole('button', { name: 'Enviar consulta' }).click()
  await expect(page.getByRole('heading', { name: 'Mensaje validado, sin enviar' })).toBeVisible()
})

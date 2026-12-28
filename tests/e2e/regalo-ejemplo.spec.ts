import { expect, test } from '@playwright/test'

/**
 * La Ribbly de ejemplo usa el mismo player que el regalo real: sirve de
 * prueba de humo de que una temática publicada se renderiza completa.
 */

for (const [slug, portada, pantallas] of [
  ['pareja', 'Este regalo especial es para...', 28],
  ['amistad', 'FRIENDSHIP EDITION', 29],
  // Cumpleaños usa las pantallas nuevas de Ribbly (portada con la torta).
  ['cumpleanos', 'Hoy es un día especial para...', 28],
] as const) {
  test(`la Ribbly de ejemplo de ${slug} se recorre con los botones`, async ({ page }) => {
    await page.goto(`/ejemplo/${slug}`)
    const activa = page.locator('.bx-slide.is-active')
    await expect(activa).toContainText('Una experiencia digital para vos.')

    await page.getByRole('button', { name: 'Slide siguiente' }).click()
    await expect(activa).toContainText(portada)
    await expect(activa).toContainText('Sofía')

    // Un segmento de progreso por pantalla (con los capítulos del hilo de la historia).
    await expect(page.locator('.bx-progress-segment')).toHaveCount(pantallas)
    await expect(page.getByRole('link', { name: 'Quiero la mía' })).toHaveAttribute(
      'href',
      `/checkout?tematica=${slug}`,
    )
  })
}

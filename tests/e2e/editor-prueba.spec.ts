import { join } from 'node:path'
import { expect, test } from '@playwright/test'

/**
 * El editor en modo prueba (/ejemplo/<temática>/personalizar): el mismo
 * editor del comprador, guardando en el navegador. Corre igual con base o en
 * modo demo.
 */

const FOTO = join(process.cwd(), 'public', 'themes', 'pareja.jpg')
const OTRA_FOTO = join(process.cwd(), 'public', 'themes', 'amistad.jpg')

// En escritorio la vista previa del regalo está al lado, con sus propios títulos.
const title = (name: string) => ({ name, exact: true, level: 1 }) as const

test.beforeEach(async ({ page }) => {
  // El tutorial de la primera vez tapa la pantalla: se prueba en editor-directo.spec.ts.
  await page.addInitScript(() => localStorage.setItem('ribbly:tutorial-editor', '1'))
})

test('se personaliza, se revisa y se "regala" sin comprar', async ({ page }) => {
  test.setTimeout(60_000)
  await page.goto('/ejemplo/pareja/personalizar')
  await expect(page.getByRole('heading', title('Personalizá tu Ribbly Pareja'))).toBeVisible()
  const guardado = page.getByRole('status').filter({ hasText: 'Guardado' })
  const globo = page.getByRole('dialog')
  const listo = () => page.getByRole('button', { name: 'Listo', exact: true }).click()

  await page.locator('#editor-para').fill('Sofía')
  await page.locator('#editor-de').fill('Lean')
  await expect(guardado).toBeVisible()

  // Pareja se edita tocando el diseño: la carta, una foto de sus momentos y la anécdota.
  await page.getByRole('button', { name: /^Dedicatoria/ }).click()
  await page.getByRole('button', { name: 'Editar: Tu carta' }).click()
  await globo.getByRole('textbox', { name: /Tu carta/ }).fill('Gracias por cada risa.')
  await listo()

  await page.getByRole('button', { name: /^Sus mejores momentos/ }).click()
  await page.getByRole('button', { name: 'Editar: Momento 1' }).click()
  await globo.locator('input[type="file"]').first().setInputFiles(FOTO)
  await expect(globo.locator('img[alt="Foto elegida"]').first()).toBeVisible()
  await listo()
  // Como en el editor real (la subida tarda): lo anterior ya quedó guardado
  // cuando llega la próxima foto.
  await expect(guardado).toBeVisible()

  await page.getByRole('button', { name: /^Anécdota/ }).click()
  await page.getByRole('button', { name: 'Editar: Foto del recuerdo' }).click()
  await globo.locator('input[type="file"]').first().setInputFiles(OTRA_FOTO)
  await expect(globo.locator('img[alt="Foto elegida"]').first()).toBeVisible()
  await listo()
  await expect(page.getByText('¡Lista para regalar!')).toBeVisible()

  // Lo cargado sobrevive a una recarga (queda en el navegador).
  await expect(guardado).toBeVisible()
  await page.reload()
  await expect(page.locator('#editor-para')).toHaveValue('Sofía')
  // También lo último que se cargó: "Guardado" tiene que decir la verdad.
  await expect(page.getByText('¡Lista para regalar!')).toBeVisible()

  await page.getByRole('button', { name: 'Regalar', exact: true }).click()
  await expect(globo).toContainText('Revisión final')
  await expect(globo).toContainText('2 cargadas')
  await globo.getByRole('button', { name: 'Bloquear y regalar' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('¡Así se regala una Ribbly!')
  await page.getByRole('button', { name: 'Ver el regalo como Sofía' }).click()
  await page.getByRole('button', { name: 'Slide siguiente' }).click()
  await expect(page.locator('.bx-overlay:not(.bx-embedded) .bx-slide.is-active')).toContainText(
    'Sofía',
  )
})

test('no deja regalar si faltan los datos obligatorios, y lleva a completarlos', async ({
  page,
}) => {
  await page.goto('/ejemplo/amistad/personalizar')
  await page.getByRole('button', { name: 'Regalar', exact: true }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Foto de la dedicatoria')
  await expect(dialog).toContainText('Foto de la anécdota')
  await expect(dialog.getByRole('button', { name: 'Bloquear y regalar' })).toBeDisabled()

  await dialog.getByRole('button', { name: /Dedicatoria: Foto de la dedicatoria/ }).click()
  await expect(dialog).toBeHidden()
  await expect(page.locator('#m-dedicatoria-photo')).toBeAttached()
  await expect(page.getByRole('button', { name: /^Dedicatoria/ })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
})

test('se llega desde la ficha de la temática', async ({ page }) => {
  await page.goto('/tematicas/cumpleanos')
  await page.getByRole('link', { name: /Probá cómo se personaliza/ }).click()
  await expect(page).toHaveURL(/\/ejemplo\/cumpleanos\/personalizar$/)
  await expect(page.getByRole('heading', title('Personalizá tu Ribbly Cumpleaños'))).toBeVisible()
})

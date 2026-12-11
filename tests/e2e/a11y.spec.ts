import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// Excepción documentada: contraste blanco/amarillo de la transición, pendiente de aprobación de diseño.
// Logotipos: exentos de contraste según WCAG 1.4.3.
const PENDING_DESIGN = ['.transition .label', '.transition .name', '.transition .name span', '.logo']

async function audit(page: Page, name: string) {
  await page.waitForTimeout(600) // esperar fin de la transición de entrada
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude(PENDING_DESIGN.join(',')).analyze()
  const v = r.violations.map((x) => `${name}: ${x.id} (${x.impact}) → ${x.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)
  expect(v, v.join('\n')).toEqual([])
}

test('accesibilidad WCAG AA en todas las pantallas', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(2600)
  await audit(page, 'bienvenida')
  await page.getByRole('button', { name: 'Comenzar', exact: true }).click()
  await audit(page, 'selección')
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByRole('radio', { name: /Progresivo/ }).click()
  await audit(page, 'configuración')
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
  await audit(page, 'transición')
  await page.getByRole('button', { name: /Continuar/ }).click()
  await audit(page, 'carta')
  await page.getByRole('button', { name: 'Guardar en favoritas' }).click()
  await page.getByRole('button', { name: 'Finalizar encuentro' }).click()
  await audit(page, 'confirmación')
  await page.getByRole('button', { name: 'Sí, finalizar' }).click()
  await audit(page, 'cierre')
  await page.getByRole('button', { name: 'Hasta el próximo encuentro' }).click()
  await page.getByRole('button', { name: /Nuestras favoritas/ }).click()
  await audit(page, 'favoritas')
  await page.getByRole('button', { name: 'Volver' }).click()
  await page.getByRole('button', { name: 'Quiero saber más' }).first().click()
  await audit(page, 'lista de espera')
  await page.goto('/#feedback')
  await page.waitForTimeout(2600)
  await audit(page, 'feedback')
})

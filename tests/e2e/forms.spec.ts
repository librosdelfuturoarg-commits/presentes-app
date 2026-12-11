import { expect, test, type Page } from '@playwright/test'

/** Intercepta solo los POST a Netlify Forms y devuelve los cuerpos enviados. */
async function captureForms(page: Page, status = 200) {
  const bodies: URLSearchParams[] = []
  await page.route(
    (url) => url.pathname === '/',
    async (route) => {
      if (route.request().method() !== 'POST') return route.continue()
      bodies.push(new URLSearchParams(route.request().postData() ?? ''))
      await route.fulfill({ status, body: 'ok' })
    },
  )
  return bodies
}

test('lista de espera: valida el email y envía solo mazo, email y versión', async ({ page }) => {
  const bodies = await captureForms(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Comenzar', exact: true }).click()
  await page.getByRole('button', { name: 'Quiero saber más' }).first().click()
  await page.getByLabel('Email').fill('sofia@')
  await page.getByRole('button', { name: 'Avisarme' }).click()
  await expect(page.getByText('Revisen el email: parece incompleto.')).toBeVisible()
  await page.getByLabel('Email').fill('sofia@example.com')
  await page.getByRole('button', { name: 'Avisarme' }).click()
  await expect(page.getByRole('heading', { name: '¡Listo!' })).toBeVisible()
  expect(bodies).toHaveLength(1)
  const b = Object.fromEntries(bodies[0])
  expect(b).toMatchObject({ 'form-name': 'lista-espera', mazo: 'familia', email: 'sofia@example.com', 'bot-field': '' })
  expect(Object.keys(b).sort()).toEqual(['bot-field', 'email', 'form-name', 'mazo', 'version'])
})

test('lista de espera sin conexión: lo informa y no envía nada', async ({ page, context }) => {
  const bodies = await captureForms(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Comenzar', exact: true }).click()
  await page.getByRole('button', { name: 'Quiero saber más' }).first().click()
  await page.getByLabel('Email').fill('sofia@example.com')
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Avisarme' }).click()
  await expect(page.getByText('Para enviarlo necesitan conexión a internet.')).toBeVisible()
  await context.setOffline(false)
  expect(bodies).toHaveLength(0)
})

test('feedback por link directo: envía solo la experiencia, sin datos del juego', async ({ page }) => {
  const bodies = await captureForms(page)
  // Jugar antes, para comprobar que nada del encuentro viaja en el formulario.
  await page.goto('/')
  await page.getByRole('button', { name: 'Comenzar', exact: true }).click()
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByLabel('Nombre 1').fill('Sofía')
  await page.getByLabel('Nombre 2').fill('Juan')
  await page.getByRole('radio', { name: /Aleatorio/ }).click()
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
  await page.getByRole('button', { name: /Continuar/ }).click()
  const question = (await page.locator('h1.question').textContent())!

  await page.goto('/#feedback')
  await expect(page.locator('h1.question')).toHaveText(question) // no interrumpe el encuentro
  await page.getByRole('button', { name: 'Finalizar encuentro' }).click()
  await page.getByRole('button', { name: 'Sí, finalizar' }).click()
  await page.getByRole('button', { name: 'Hasta el próximo encuentro' }).click()
  await page.evaluate(() => (location.hash = ''))
  await page.evaluate(() => (location.hash = 'feedback'))
  await expect(page.getByRole('heading', { name: 'Cuéntennos cómo les fue.' })).toBeVisible()
  await page.getByRole('button', { name: 'Enviar comentarios' }).click()
  await expect(page.getByText('Respondan al menos una pregunta.')).toBeVisible()
  await page.getByRole('button', { name: 'Progresivo' }).click()
  await page.getByRole('radiogroup', { name: /buenas conversaciones/ }).getByRole('radio', { name: '5' }).click()
  await page.getByRole('radiogroup', { name: /Volverían/ }).getByRole('radio', { name: 'Sí' }).click()
  await page.getByLabel('¿Algo los frustró o no se entendió?').fill('El botón tarda en habilitarse')
  await page.getByRole('button', { name: 'Enviar comentarios' }).click()
  await expect(page.getByRole('heading', { name: '¡Gracias!' })).toBeVisible()
  const b = Object.fromEntries(bodies[0])
  expect(b).toMatchObject({ 'form-name': 'feedback', modos: 'Progresivo', conversaciones: '5', volverian: 'Sí', frustraciones: 'El botón tarda en habilitarse' })
  const all = bodies[0].toString()
  expect(all).not.toContain('Sof')
  expect(all).not.toContain('Juan')
  expect(decodeURIComponent(all.replace(/\+/g, ' '))).not.toContain(question)
})

test('error del servidor: informa y permite reintentar', async ({ page }) => {
  await captureForms(page, 500)
  await page.goto('/#feedback')
  await page.getByRole('radiogroup', { name: /Pagarían/ }).getByRole('radio', { name: 'Tal vez' }).click()
  await page.getByRole('button', { name: 'Enviar comentarios' }).click()
  await expect(page.getByText('No pudimos enviarlo. Prueben de nuevo en un rato.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Enviar comentarios' })).toBeEnabled()
})

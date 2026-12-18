import { expect, mockApi, seedAccess, test, type Page } from './fixtures'

async function startGame(page: Page, mode: string) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByLabel('Nombre 1').fill('Sofía')
  await page.getByLabel('Nombre 2').fill('Juan')
  await page.getByRole('radio', { name: new RegExp(mode) }).click()
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
}

async function playOne(page: Page) {
  await page.getByRole('button', { name: /Continuar/ }).click()
  const next = page.getByRole('button', { name: 'Siguiente pregunta' })
  await expect(next).toBeDisabled()
  await expect(next).toBeEnabled({ timeout: 4000 })
  await next.click()
}

test('encuentro completo: transición, bloqueo, favorita, cierre', async ({ page }) => {
  await startGame(page, 'Aleatorio')
  await expect(page.getByText('Le toca preguntar a')).toBeVisible()
  await playOne(page)
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByRole('button', { name: 'Guardar en favoritas' }).click()
  await expect(page.getByRole('button', { name: 'Quitar de favoritas' })).toBeVisible()
  await page.getByRole('button', { name: 'Finalizar encuentro' }).click()
  await page.getByRole('button', { name: 'Sí, finalizar' }).click()
  await expect(page.getByText('Siempre hay algo más por descubrir…')).toBeVisible()
  await page.getByRole('button', { name: 'Hasta el próximo encuentro' }).click()
  await page.getByRole('button', { name: /Nuestras cartas favoritas/ }).click()
  await expect(page.locator('.fav')).toHaveCount(1)
})

test('recuperación exacta tras recargar', async ({ page }) => {
  await startGame(page, 'Progresivo')
  await playOne(page)
  await page.getByRole('button', { name: /Continuar/ }).click()
  const q = await page.locator('h1.question').textContent()
  const turn = await page.locator('.turn strong').textContent()
  // La recuperación es hasta la última transacción confirmada (Master §6): esperar a que el paso quede guardado.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<string | undefined>((res) => {
            const r = indexedDB.open('presentes')
            r.onsuccess = () => {
              const g = r.result.transaction('activeSession').objectStore('activeSession').get('current')
              g.onsuccess = () => {
                res(g.result?.state?.phase)
                r.result.close()
              }
            }
          }),
      ),
    )
    .toBe('question')
  await page.reload()
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await page.getByRole('button', { name: 'Retomar encuentro' }).click()
  await expect(page.locator('h1.question')).toHaveText(q!)
  await expect(page.locator('.turn strong')).toHaveText(turn!)
})

test('modo progresivo con intervalo 1 llega al mensaje de fin de recorrido', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByRole('radio', { name: /Progresivo/ }).click()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Menos' }).click()
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
  for (let i = 0; i < 3; i++) await playOne(page)
  await expect(page.getByText('Completaron el encuentro de hoy.')).toBeVisible()
  await page.getByRole('button', { name: 'Finalizar', exact: true }).click()
  await expect(page.getByText('Siempre hay algo más por descubrir…')).toBeVisible()
})

test('una segunda pestaña queda bloqueada hasta tomar el control', async ({ page, context }) => {
  await startGame(page, 'Aleatorio')
  const second = await context.newPage()
  await second.goto('/')
  await expect(second.getByText('Presentes está abierto en otra pestaña o ventana.')).toBeVisible()
  await second.getByRole('button', { name: 'Usar en esta pestaña' }).click()
  await expect(second.getByRole('button', { name: 'Empezar', exact: true })).toBeVisible()
  await expect(page.getByText('Presentes está abierto en otra pestaña o ventana.')).toBeVisible({ timeout: 5000 })
  await second.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(second.getByText('Tienen un encuentro sin terminar.')).toBeVisible()
})

test('funciona sin conexión después de la preparación', async ({ browser }) => {
  // Contexto propio sin servidor simulado: el mazo ya está descargado y no hace falta red,
  // y así el service worker se prueba sin interferencias de route (Firefox/Safari).
  const context = await browser.newContext()
  await seedAccess(context, Date.now(), true)
  const page = await context.newPage()
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page.getByText('Listo para jugar sin conexión.')).toBeVisible({ timeout: 15000 })
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByRole('radio', { name: /Nivel fijo/ }).click()
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
  await playOne(page)
  await page.getByRole('button', { name: /Continuar/ }).click()
  await expect(page.locator('h1.question')).not.toBeEmpty()
  // fuentes locales cargadas sin red
  expect(await page.evaluate(() => document.fonts.check('32px "DM Serif Display"'))).toBe(true)
  await page.getByRole('button', { name: 'Compartir pregunta' }).click()
  await page.getByRole('button', { name: 'Compartir', exact: true }).click()
  await expect(page.getByText('Para compartir necesitan conexión a internet.')).toBeVisible()
  await context.close()
})

test('sin Web Locks, la alternativa en IndexedDB también protege', async ({ browser }) => {
  const context = await browser.newContext()
  await mockApi(context)
  await seedAccess(context)
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'locks', { value: undefined, configurable: true })
  })
  const page = await context.newPage()
  await startGame(page, 'Aleatorio')
  const second = await context.newPage()
  await second.goto('/')
  await expect(second.getByText('Presentes está abierto en otra pestaña o ventana.')).toBeVisible()
  await second.getByRole('button', { name: 'Usar en esta pestaña' }).click()
  await expect(second.getByRole('button', { name: 'Empezar', exact: true })).toBeVisible()
  await expect(page.getByText('Presentes está abierto en otra pestaña o ventana.')).toBeVisible({ timeout: 8000 })
  await context.close()
})

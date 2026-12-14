import { expect, mockApi, seedAccess, test } from './fixtures'

test.use({ fullDeck: false })

const DAY = 24 * 60 * 60 * 1000

test('sin compra: muestra gratis de 5 preguntas y, al terminarla, lleva a activar', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page.getByText('Muestra gratis', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Probar gratis/ }).click()
  await expect(page.getByText(/Muestra gratis: 5 preguntas/)).toBeVisible()
  await expect(page.getByRole('radio', { name: /Aleatorio/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: /Continuar/ }).click()
    await expect(page.getByRole('button', { name: 'Siguiente pregunta' })).toBeEnabled({ timeout: 4000 })
    await page.getByRole('button', { name: 'Siguiente pregunta' }).click()
  }
  await expect(page.getByText('Jugaron las 5 preguntas de la muestra.')).toBeVisible()
  await page.getByRole('button', { name: 'Quiero el mazo completo' }).click()
  await expect(page.getByText('Siempre hay algo más por descubrir…')).toBeVisible()
  await page.getByRole('button', { name: 'Hasta el próximo encuentro' }).click()
  await expect(page.getByRole('heading', { name: 'Activen su mazo.' })).toBeVisible()
})

test('activar con email y pedido descarga el mazo completo y queda guardado', async ({ page }) => {
  await page.goto('/#activar')
  await expect(page.getByRole('heading', { name: 'Activen su mazo.' })).toBeVisible()
  await page.getByLabel('Email de la compra').fill('sofia@example.com')
  await page.getByLabel('Número de pedido').fill('#1042')
  await page.getByRole('button', { name: 'Activar' }).click()
  await expect(page.getByRole('heading', { name: '¡Listo!' })).toBeVisible()
  await page.getByRole('button', { name: 'Jugar' }).click()
  await expect(page.getByRole('radio', { name: /Aleatorio/ })).toBeVisible() // mazo completo: cuatro modos
  // tras recargar sigue activado (y sin conexión no hace falta el servidor)
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Jugar Parejas' })).toBeVisible()
  await page.getByRole('button', { name: 'Información' }).click()
  await expect(page.getByText(/Mazo completo activado en este dispositivo \(pedido 1042\)/)).toBeVisible()
})

for (const [error, text] of [
  ['no_encontrada', 'No encontramos una compra con esos datos.'],
  ['limite_dispositivos', 'Esta compra ya se activó en 4 dispositivos.'],
  ['revocada', 'Esta compra fue reembolsada o anulada'],
  ['demasiados_intentos', 'Hubo demasiados intentos.'],
] as const) {
  test(`error al activar: ${error}`, async ({ page, context }) => {
    await context.unrouteAll()
    await mockApi(context, { activar: { status: 403, body: { ok: false, error } } })
    await page.goto('/#activar')
    await page.getByLabel('Email de la compra').fill('sofia@example.com')
    await page.getByLabel('Número de pedido').fill('1042')
    await page.getByRole('button', { name: 'Activar' }).click()
    await expect(page.getByText(text, { exact: false })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Activen su mazo.' })).toBeVisible()
  })
}

test('sin conexión, activar lo informa sin intentar', async ({ page, context }) => {
  await page.goto('/#activar')
  await page.getByLabel('Email de la compra').fill('sofia@example.com')
  await page.getByLabel('Número de pedido').fill('1042')
  await context.setOffline(true)
  // WebKit a veces tarda en reflejar el modo sin conexión: esperar a que el navegador lo informe.
  await page.waitForFunction(() => navigator.onLine === false)
  await page.getByRole('button', { name: 'Activar' }).click()
  await expect(page.getByText('Para activar necesitan conexión a internet.')).toBeVisible()
  await context.setOffline(false)
})

test('revalidación: si la compra se reembolsó, vuelve a la muestra y lo avisa', async ({ page, context }) => {
  await context.unrouteAll()
  await mockApi(context, { estado: { status: 200, body: { ok: true, activa: false, mazos: [] } } })
  await seedAccess(context, Date.now() - 8 * DAY)
  await page.goto('/')
  await expect(page.getByText('El acceso al mazo completo ya no está activo en este dispositivo.')).toBeVisible({ timeout: 8000 })
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page.getByRole('button', { name: /Probar gratis/ })).toBeVisible()
})

test('revalidación: dentro de los 7 días no consulta al servidor', async ({ page, context }) => {
  let calls = 0
  await context.unrouteAll()
  await mockApi(context)
  await context.route('**/api/estado', (r) => {
    calls++
    return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"activa":false,"mazos":[]}' })
  })
  await seedAccess(context, Date.now() - 2 * DAY)
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Jugar Parejas' })).toBeVisible()
  expect(calls).toBe(0)
})

test('accesibilidad WCAG AA: activar y muestra', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright')
  const audit = async () => {
    await page.waitForTimeout(600)
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.logo').analyze()
    expect(r.violations.map((v) => v.id)).toEqual([])
  }
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await audit() // selección en modo muestra
  await page.getByRole('button', { name: /Probar gratis/ }).click()
  await audit() // configuración de la muestra
  await page.getByRole('button', { name: 'Volver' }).click()
  await page.getByRole('button', { name: /Ya lo compré/ }).click()
  await page.getByRole('button', { name: 'Activar' }).click()
  await audit() // activar con mensaje de error visible
})

test('administración (#admin): ver una compra y liberar sus dispositivos', async ({ page, context }) => {
  const calls: { auth: string | null; body: Record<string, unknown> }[] = []
  await context.route('**/api/admin', async (r) => {
    const body = JSON.parse(r.request().postData() ?? '{}')
    calls.push({ auth: r.request().headers()['authorization'] ?? null, body })
    const dispositivos = body.accion === 'liberar' ? [] : [{ alta: '2026-12-11T10:00:00Z', ultimo: '2026-12-12T10:00:00Z' }, { alta: '2026-12-12T11:00:00Z', ultimo: '2026-12-12T11:00:00Z' }]
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, accion: body.accion, pedido: '999999', estado: 'activa', mazos: ['parejas-soft'], prueba: true, creada: '2026-12-11T10:00:00Z', dispositivos, maxDispositivos: 4 }) })
  })
  await page.goto('/#admin')
  await expect(page.getByRole('heading', { name: 'Administración' })).toBeVisible()
  await page.getByLabel('Clave de administración').fill('una-clave-de-prueba-larga')
  await page.getByLabel('Número de pedido').fill('999999')
  await page.getByRole('button', { name: 'Ver estado' }).click()
  await expect(page.getByText('2 de 4')).toBeVisible()
  await page.getByRole('button', { name: 'Liberar dispositivos' }).click()
  await page.getByRole('button', { name: 'Sí, liberar' }).click()
  await expect(page.getByText('0 de 4')).toBeVisible()
  expect(calls.map((c) => c.body.accion)).toEqual(['ver', 'liberar'])
  expect(calls.every((c) => c.auth === 'Bearer una-clave-de-prueba-larga')).toBe(true)
})

test.describe('dentro del navegador de Instagram', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 320.0.0.0 (iPhone14,5; iOS 17_5)',
  })
  test('Activar avisa que lo abran en su navegador y deja activar igual', async ({ page }) => {
    await page.goto('/#activar')
    const note = page.getByRole('note', { name: 'Abrir en el navegador' })
    await expect(note).toContainText('Están dentro de Instagram.')
    await expect(note).toContainText('Abrir en Safari')
    await expect(page.getByLabel('Email de la compra')).toBeVisible()
  })
})

test('en Chrome o Safari no aparece el aviso del navegador interno', async ({ page }) => {
  await page.goto('/#activar')
  await expect(page.getByLabel('Email de la compra')).toBeVisible()
  await expect(page.getByRole('note', { name: 'Abrir en el navegador' })).toHaveCount(0)
})

test('muestra gratis: links para comprar y para pedir ayuda', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Comprar el mazo completo' })).toHaveAttribute('href', /presentes\.impultienda\.ar\/o\/mazo-parejas\?utm_source=app/)
  await page.goto('/#activar')
  await expect(page.getByRole('link', { name: 'Comprar el mazo completo' })).toHaveAttribute('href', /utm_medium=muestra/)
  await expect(page.getByRole('link', { name: /formulario de contacto/ })).toHaveAttribute('href', 'https://presentes.com.ar/contacto')
})

test('administración (#admin): registrar a mano una compra que Impultienda no avisó', async ({ page, context }) => {
  const calls: Record<string, unknown>[] = []
  await context.route('**/api/admin', async (r) => {
    const body = JSON.parse(r.request().postData() ?? '{}')
    calls.push(body)
    if (body.accion === 'ver') return r.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'no_encontrada' }) })
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, accion: 'registrar', pedido: '2077', estado: 'activa', mazos: ['parejas-soft'], prueba: false, creada: '2026-12-14T10:00:00Z', dispositivos: [], maxDispositivos: 4, emailCoincide: true }) })
  })
  await page.goto('/#admin')
  await page.getByLabel('Clave de administración').fill('una-clave-de-prueba-larga')
  await page.getByLabel('Número de pedido').fill('2077')
  await page.getByRole('button', { name: 'Ver estado' }).click()
  await expect(page.getByText(/pueden registrarla a mano/)).toBeVisible()
  await page.getByRole('button', { name: 'Registrar compra' }).click()
  await page.getByRole('button', { name: 'Sí, registrar' }).click()
  await expect(page.getByText('Para registrar una compra, completen el email de la compra.')).toBeVisible()
  await page.getByLabel(/Email de la compra/).fill('mariana@example.com')
  await page.getByRole('button', { name: 'Registrar compra' }).click()
  await page.getByRole('button', { name: 'Sí, registrar' }).click()
  await expect(page.getByText(/la compra quedó registrada/)).toBeVisible()
  await expect(page.getByText('0 de 4')).toBeVisible()
  expect(calls.at(-1)).toMatchObject({ accion: 'registrar', pedido: '2077', email: 'mariana@example.com' })
})

test('administración (#admin): descargar respaldo y restaurar una copia automática', async ({ page, context }) => {
  const calls: Record<string, unknown>[] = []
  const snap = { version: 1, creado: '2026-12-14T03:00:00Z', compras: { '1042': { emailHash: 'h', mazos: ['parejas-soft'], productos: [], estado: 'activa', dispositivos: [], prueba: false, creada: 'x', eventos: [] } } }
  await context.route('**/api/admin', async (r) => {
    const body = JSON.parse(r.request().postData() ?? '{}')
    calls.push(body)
    const res =
      body.accion === 'exportar'
        ? { ok: true, accion: 'exportar', pedido: '', respaldo: snap }
        : body.accion === 'respaldos'
          ? { ok: true, accion: 'respaldos', pedido: '', fechas: [{ fecha: '2026-12-14', compras: 1 }] }
          : { ok: true, accion: 'restaurar', pedido: '', restauradas: 1, copiaPrevia: 'antes-de-restaurar-x' }
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) })
  })
  await page.goto('/#admin')
  await page.getByLabel('Clave de administración').fill('una-clave-de-prueba-larga')
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar respaldo' }).click()
  expect((await dl).suggestedFilename()).toMatch(/^presentes-compras-\d{4}-\d{2}-\d{2}\.json$/)
  await page.getByRole('button', { name: 'Ver copias automáticas' }).click()
  await expect(page.getByText('2026-12-14 · 1 compras')).toBeVisible()
  await page.getByRole('button', { name: 'Restaurar', exact: true }).click()
  await page.getByRole('button', { name: 'Sí, restaurar' }).click()
  await expect(page.getByText(/se restauraron 1 compras/)).toBeVisible()
  expect(calls.map((c) => c.accion)).toEqual(['exportar', 'respaldos', 'restaurar'])
  expect(calls.at(-1)).toMatchObject({ fecha: '2026-12-14' })
})

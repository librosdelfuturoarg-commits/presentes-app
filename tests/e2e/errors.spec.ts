import { expect, test, type Page } from './fixtures'

async function startGame(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByRole('radio', { name: /Aleatorio/ }).click()
  await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
  await page.getByRole('button', { name: /Continuar/ }).click()
}

/** Escribe directo en IndexedDB, como si el dato se hubiera dañado. */
async function corruptSession(page: Page, mutate: string) {
  await page.evaluate(
    (code) =>
      new Promise<void>((res, rej) => {
        const r = indexedDB.open('presentes')
        r.onerror = () => rej(r.error)
        r.onsuccess = () => {
          const db = r.result
          const tx = db.transaction('activeSession', 'readwrite')
          const st = tx.objectStore('activeSession')
          const g = st.get('current')
          g.onsuccess = () => {
            const row = g.result
            new Function('row', code)(row)
            st.put(row)
          }
          tx.oncomplete = () => {
            db.close()
            res()
          }
        }
      }),
    mutate,
  )
}

test.describe('almacenamiento', () => {
  test('sin IndexedDB: juego en modo temporal con advertencia, favorita no se marca falsamente', async ({ page }) => {
    await page.addInitScript(() => {
      // Safari también expone el nombre viejo (webkitIndexedDB): hay que quitar todos para simular «sin almacenamiento».
      for (const k of ['indexedDB', 'webkitIndexedDB', 'mozIndexedDB', 'msIndexedDB'])
        try {
          Object.defineProperty(window, k, { value: undefined, configurable: true })
        } catch {
          /* no existe en este navegador */
        }
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Empezar', exact: true }).click()
    await expect(page.getByText('Este navegador no nos deja guardar datos.', { exact: false })).toBeVisible()
    // Sin almacenamiento no hay mazo descargado: se juega la muestra gratis (sin elegir modo).
    await page.getByRole('button', { name: /Probar gratis/ }).click()
    await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
    await page.getByRole('button', { name: /Continuar/ }).click()
    await expect(page.locator('h1.question')).not.toBeEmpty()
    await page.getByRole('button', { name: 'Guardar en favoritas' }).click()
    await expect(page.getByText('No pudimos guardar la favorita en este dispositivo.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guardar en favoritas' })).toBeVisible()
  })

  test('falla de escritura en pleno juego (cuota llena): avisa y se sigue jugando', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __failWrites?: boolean }
      for (const m of ['put', 'add', 'delete'] as const) {
        const orig = IDBObjectStore.prototype[m] as (...a: unknown[]) => IDBRequest
        ;(IDBObjectStore.prototype as unknown as Record<string, unknown>)[m] = function (this: IDBObjectStore, ...a: unknown[]) {
          if (w.__failWrites) throw new DOMException('Sin espacio', 'QuotaExceededError')
          return orig.apply(this, a)
        }
      }
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Empezar', exact: true }).click()
    await page.getByRole('button', { name: 'Jugar' }).click()
    await page.getByRole('radio', { name: /Aleatorio/ }).click()
    await page.evaluate(() => ((window as unknown as { __failWrites: boolean }).__failWrites = true))
    await page.getByRole('button', { name: 'Comenzar encuentro' }).click()
    // 1) Primera falla al guardar el encuentro: se avisa una vez.
    await expect(page.getByText('No pudimos guardar el encuentro.', { exact: false })).toBeVisible()
    await page.getByRole('button', { name: /Continuar/ }).click()
    // 2) La favorita avisa siempre y el corazón no queda activo.
    await page.getByRole('button', { name: 'Guardar en favoritas' }).click()
    await expect(page.getByText('No pudimos guardar la favorita. Prueben de nuevo.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guardar en favoritas' })).toBeVisible()
    // 3) Se sigue jugando y el aviso de progreso no se repite en cada acción.
    await expect(page.getByRole('button', { name: 'Siguiente pregunta' })).toBeEnabled({ timeout: 4000 })
    await page.getByRole('button', { name: 'Siguiente pregunta' }).click()
    await page.getByRole('button', { name: /Continuar/ }).click()
    await expect(page.locator('h1.question')).not.toBeEmpty()
    await expect(page.getByText('No pudimos guardar el progreso.', { exact: false })).toHaveCount(0)
  })

  for (const [name, code] of [
    ['pregunta inexistente', "row.state.questionId = 'PAR-999999'"],
    ['estructura rota', 'row.state = { schema: 1, phase: "question" }'],
    ['basura', 'row.state = "x"'],
  ] as const) {
    test(`encuentro dañado (${name}): se ofrece empezar de nuevo sin perder favoritas`, async ({ page }) => {
      await startGame(page)
      await page.getByRole('button', { name: 'Guardar en favoritas' }).click()
      await expect(page.getByRole('button', { name: 'Quitar de favoritas' })).toBeVisible()
      await corruptSession(page, code)
      await page.reload()
      await page.getByRole('button', { name: 'Empezar', exact: true }).click()
      await expect(page.getByRole('heading', { name: 'Elijan su próximo encuentro.' })).toBeVisible()
      await page.getByRole('button', { name: /Nuestras cartas favoritas/ }).click()
      await expect(page.locator('.fav')).toHaveCount(1)
    })
  }
})

test.describe('compartir', () => {
  test('dispositivo sin Web Share de archivos: lo informa sin romper el juego', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
      Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true })
    })
    await startGame(page)
    await page.getByRole('button', { name: 'Compartir pregunta' }).click()
    await expect(page.getByRole('img', { name: /Vista previa/ })).toBeVisible()
    await page.getByRole('button', { name: 'Compartir', exact: true }).click()
    await expect(page.getByText('Este dispositivo no permite compartir imágenes desde el navegador.')).toBeVisible()
  })

  test('error al compartir: informa y permite reintentar', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true })
      Object.defineProperty(navigator, 'share', { value: () => Promise.reject(new Error('x')), configurable: true })
    })
    await startGame(page)
    await page.getByRole('button', { name: 'Compartir pregunta' }).click()
    await page.getByRole('button', { name: 'Compartir', exact: true }).click()
    await expect(page.getByText('No pudimos compartir la imagen. Prueben de nuevo.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible()
  })

  test('cancelar el menú nativo no cambia el juego; la imagen no lleva nombres', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __shared?: File[] }
      Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true })
      Object.defineProperty(navigator, 'share', {
        value: (d: { files: File[] }) => {
          w.__shared = d.files
          return Promise.reject(new DOMException('cancel', 'AbortError'))
        },
        configurable: true,
      })
    })
    await startGame(page)
    const q = await page.locator('h1.question').textContent()
    const turn = await page.locator('.turn strong').textContent()
    await page.getByRole('button', { name: 'Compartir pregunta' }).click()
    await page.getByRole('button', { name: 'Compartir', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('h1.question')).toHaveText(q!)
    await expect(page.locator('.turn strong')).toHaveText(turn!)
    const meta = await page.evaluate(() => {
      const f = (window as unknown as { __shared: File[] }).__shared[0]
      return { name: f.name, type: f.type, size: f.size }
    })
    expect(meta).toMatchObject({ name: 'presentes.png', type: 'image/png' })
    expect(meta.size).toBeGreaterThan(10_000)
  })
})

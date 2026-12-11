/**
 * Fixtures E2E del acceso pago. Por defecto cada prueba corre con el mazo completo activado
 * (servidor /api/* simulado). Las pruebas de la muestra usan `test.use({ fullDeck: false })`.
 */
import { readFileSync } from 'node:fs'
import { test as base, expect, type BrowserContext, type Route } from '@playwright/test'

const q = JSON.parse(readFileSync('content/parejas/questions.json', 'utf8'))
const c = JSON.parse(readFileSync('content/parejas/closing.json', 'utf8'))
export const FULL_DECK = { deckId: 'parejas-soft', contentVersion: q.contentVersion, questions: q.questions, closing: c.closing }

export interface ApiMock {
  activar?: { status: number; body: unknown }
  estado?: { status: number; body: unknown }
}

const OK_ACTIVAR = { status: 200, body: { ok: true, token: 'token-de-prueba', mazos: ['parejas-soft'] } }
const OK_ESTADO = { status: 200, body: { ok: true, activa: true, mazos: ['parejas-soft'] } }

export async function mockApi(context: BrowserContext, mock: ApiMock = {}) {
  await context.route('**/api/**', async (route: Route) => {
    const path = new URL(route.request().url()).pathname
    const r =
      path === '/api/activar'
        ? (mock.activar ?? OK_ACTIVAR)
        : path === '/api/mazo'
          ? { status: 200, body: { ok: true, contenido: FULL_DECK } }
          : path === '/api/estado'
            ? (mock.estado ?? OK_ESTADO)
            : { status: 404, body: { ok: false } }
    await route.fulfill({ status: r.status, contentType: 'application/json', body: JSON.stringify(r.body) })
  })
}

/** Deja un acceso activado en el almacenamiento del contexto (como si ya hubieran activado antes). */
export async function seedAccess(context: BrowserContext, lastCheck = Date.now(), keepServiceWorker = false) {
  const page = await context.newPage()
  await page.goto('/')
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<boolean>((res) => {
            const r = indexedDB.open('presentes')
            r.onsuccess = () => {
              const db = r.result
              if (!db.objectStoreNames.contains('settings')) return (db.close(), res(false))
              const g = db.transaction('settings').objectStore('settings').get('deviceId')
              g.onsuccess = () => (db.close(), res(!!g.result))
            }
            r.onerror = () => res(false)
          }),
      ),
    )
    .toBe(true)
  await page.evaluate(
    ({ lc, deck }) =>
      new Promise<void>((res) => {
        const r = indexedDB.open('presentes')
        r.onsuccess = () => {
          const db = r.result
          const tx = db.transaction(['settings', 'content', 'metadata'], 'readwrite')
          // Mazo ya descargado, como en un dispositivo activado (no depende del servidor simulado:
          // en Safari los pedidos de una página controlada por el service worker no pasan por route).
          tx.objectStore('content').put({ key: 'deck:parejas-soft', value: deck })
          tx.objectStore('settings').put({ key: 'access', value: { token: 'token-de-prueba', mazos: ['parejas-soft'], pedido: '1042', lastCheck: lc } })
          // Esta pestaña auxiliar se cierra enseguida: se libera la propiedad para no dejar un dueño "vivo" 10 s.
          tx.objectStore('metadata').delete('owner')
          tx.oncomplete = () => (db.close(), res())
        }
      }),
    { lc: lastCheck, deck: FULL_DECK },
  )
  // La pestaña auxiliar registró el service worker: se quita para que la prueba arranque como antes
  // (en Safari, una página ya controlada por el service worker esquiva el servidor simulado).
  if (!keepServiceWorker)
    await page.evaluate(async () => {
      const regs = (await navigator.serviceWorker?.getRegistrations()) ?? []
      await Promise.all(regs.map((r) => r.unregister()))
    })
  await page.close()
}

export const test = base.extend<{ fullDeck: boolean }>({
  fullDeck: [true, { option: true }],
  context: async ({ context, fullDeck }, provide) => {
    await mockApi(context)
    if (fullDeck) await seedAccess(context)
    await provide(context)
  },
})

export { expect }

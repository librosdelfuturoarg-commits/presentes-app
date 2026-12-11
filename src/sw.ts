/**
 * Service Worker propio (AT-52, injectManifest).
 * - Precachea código, CSS, fuentes, iconos y contenido versionado (AT-53/54).
 * - Navegación offline servida desde index.html precacheado.
 * - No se activa solo: espera SKIP_WAITING, que la app envía únicamente sin encuentro activo ni guardado (AT-58).
 */
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>
  skipWaiting: () => Promise<void>
  addEventListener: (type: 'message', cb: (e: { data?: { type?: string } }) => void) => void
}

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

self.addEventListener('message', (e) => {
  if (e.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})

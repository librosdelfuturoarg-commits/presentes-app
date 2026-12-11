/** Registro del SW, estado offline, actualizaciones diferidas e instalación (AT-54–58, AT-64). */
import { registerSW } from 'virtual:pwa-register'
import { useApp } from '../store/useApp'

export function setupPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    useApp.setState({ installEvent: e as never })
  })
  window.addEventListener('appinstalled', () => useApp.setState({ installEvent: null }))

  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    useApp.setState({ offline: 'unsupported' })
    return
  }
  useApp.setState({ offline: navigator.serviceWorker.controller ? 'ready' : 'preparing' })

  const updateSW = registerSW({
    immediate: true,
    onOfflineReady() {
      useApp.setState({ offline: 'ready' })
    },
    onNeedRefresh() {
      // Se descarga ahora, pero se activa solo fuera de un encuentro (ver App.tsx).
      useApp.setState({ updateReady: () => void updateSW(true) })
    },
    onRegisteredSW(_url, reg) {
      if (reg?.active) useApp.setState({ offline: 'ready' })
      else
        void navigator.serviceWorker.ready.then(() => useApp.setState({ offline: 'ready' })).catch(() => {})
      // Buscar actualizaciones cada hora mientras la app esté abierta.
      if (reg) window.setInterval(() => void reg.update().catch(() => {}), 60 * 60 * 1000)
    },
    onRegisterError() {
      useApp.setState({ offline: 'failed' })
    },
  })
}

/**
 * Registers the service worker that lets the installed app open offline (src/pwa/sw.js).
 * Production builds only: the dev server has no /sw.js, and caching would hide edits.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Not fatal: the app works online without it.
    })
  })
}

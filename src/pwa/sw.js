// Little Bloom service worker. Template: vite.config.ts fills in the build's file list and
// version when it emits /sw.js, so this file is never served as-is.
//
// What it does: lets the installed app open without a connection, and keeps illustrations
// so pages don't flash empty. What it never does: touch requests to other origins. Supabase
// (sign-in, memories, recordings) is a different origin, so private data is never stored
// by the service worker on the device.

const VERSION = '__VERSION__'
const PRECACHE = /** @type {string[]} */ (__PRECACHE__)

const SHELL_CACHE = `lb-shell-${VERSION}`
// Illustrations rarely change and are shared across versions, so this cache is not versioned.
const ART_CACHE = 'lb-art'
// "/" rather than "/index.html": Cloudflare Pages redirects the latter, and browsers reject
// a redirected response as the answer to a page load.
const SHELL_URL = '/'
// Static files are the same for every requester, but servers may send "Vary: Origin". Module
// scripts are requested with an Origin header and the install step's copies were not, so a
// strict lookup would miss them and the offline app would load blank.
const MATCH = { ignoreVary: true }

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('lb-shell-') && key !== SHELL_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  // Other origins (Supabase and anything else) pass straight through, untouched.
  if (url.origin !== self.location.origin) return

  // Pages: always try the network first so a new deployment shows up immediately.
  // Offline, fall back to the saved app; it then shows its own connection messages.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match(SHELL_URL, MATCH).then((cached) => cached ?? Response.error()),
      ),
    )
    return
  }

  // Hashed build files never change under the same name: serve the saved copy.
  if (url.pathname.startsWith('/assets/') || PRECACHE.includes(url.pathname)) {
    event.respondWith(caches.match(request, MATCH).then((cached) => cached ?? fetch(request)))
    return
  }

  // Illustrations: show the saved copy at once and refresh it in the background. Images only:
  // recorded audio also lives under /editorial-assets/, and media players ask for byte ranges
  // that a saved whole file would answer wrongly (Safari will not play a 200 given for a 206).
  const isArt = url.pathname.startsWith('/editorial-assets/') || url.pathname.startsWith('/development/')
  if (isArt && request.destination === 'image' && !request.headers.has('range')) {
    event.respondWith(
      caches.open(ART_CACHE).then((cache) =>
        cache.match(request, MATCH).then((cached) => {
          const refresh = fetch(request)
            .then((response) => {
              if (response.ok) void cache.put(request, response.clone())
              return response
            })
            .catch(() => cached ?? Response.error())
          if (cached) {
            event.waitUntil(refresh)
            return cached
          }
          return refresh
        }),
      ),
    )
  }
  // Everything else, including the film and recorded audio (range requests), goes to the network.
})

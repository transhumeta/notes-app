/* Service worker: keeps a copy of the app on the device so it opens offline,
   and syncs notes in the background when the connection comes back. */

// Change this whenever you change ANY app file, or installed copies keep the old version.
const VERSION = 'v9';
const CACHE = 'notes-shell-' + VERSION;
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'js/db.js',
  'js/github.js',
  'js/merge.js',
  'js/markdown.js',
  'js/sync.js',
  'js/zip.js',
  'js/app.js',
  'js/vendor/qrcode.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
];

importScripts('js/db.js', 'js/github.js', 'js/merge.js', 'js/sync.js');

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the browser's HTTP cache so we store the files that were just published.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('notes-shell-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// The page sends this when you press "Reload" on the "new version" banner.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // GitHub API calls go straight to the network
  // The Joplin version in joplin/ is a separate page with its own storage, not part of this app.
  const scopePath = new URL(self.registration.scope).pathname;
  if (url.pathname === scopePath + 'joplin' || url.pathname.startsWith(scopePath + 'joplin/')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      return (await cache.match('index.html')) || fetch(req);
    }
    return (await cache.match(req, { ignoreSearch: true })) || fetch(req);
  })());
});

// Background Sync: the page asks for this when it couldn't reach GitHub.
self.addEventListener('sync', (event) => {
  if (event.tag === 'notes-sync') event.waitUntil(self.NotesSync.run());
});

/* ============================================================
   admin/sw.js — Service Worker prudent pour Compta Guide Admin
   RÈGLE STRICTE : cache uniquement les assets statiques du shell.
   Ne met JAMAIS en cache d'appels API, de réponses authentifiées,
   de médias privés ni de données administratives sensibles.
   ============================================================ */

const CACHE_NAME = 'compta-admin-shell-v33';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './admin.css',
  './admin.js',
  '../assets/icons/logo.svg',
  '../assets/icons/icon-192.png',
  '../assets/icons/icon-512.png',
  '../assets/images/hero-finance-africa.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

function isSafeStaticShellRequest(request) {
  if (request.method !== 'GET') return false;
  if (request.headers.has('Authorization')) return false;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.includes('/api/')) return false;

  return (
    url.pathname.endsWith('/admin/') ||
    url.pathname.endsWith('/admin/index.html') ||
    url.pathname.endsWith('/admin/manifest.json') ||
    url.pathname.endsWith('/admin/admin.css') ||
    url.pathname.endsWith('/admin/admin.js') ||
    url.pathname.includes('/assets/icons/')
  );
}

self.addEventListener('fetch', (event) => {
  if (!isSafeStaticShellRequest(event.request)) {
    return; // Laisse passer directement vers le réseau sans jamais toucher au cache
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const cc = (res.headers.get('Cache-Control') || '').toLowerCase();
        if (res && res.status === 200 && res.type === 'basic' && !cc.includes('no-store') && !cc.includes('private')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

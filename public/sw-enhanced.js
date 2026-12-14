/* global self, caches, fetch, URL */
/*
 * Service worker "full" — HTML network-first, assets cache-first, fallback
 * offline.html, push e clique na notificacao.
 *
 * NAO esta registrado hoje. O unico service worker ativo e o `push-sw.js`, que
 * nao intercepta `fetch` justamente para nao servir HTML antigo. Se um dia este
 * arquivo virar o unico SW, ele precisa absorver o push do `push-sw.js` e o
 * `src/hooks/usePWAPushNotifications.ts` deve parar de registrar o outro — dois
 * SW no mesmo escopo nao coexistem.
 *
 * Regra que este arquivo segue: **nada de cache para requisicao autenticada.**
 * `/rest/v1/` e `/functions/v1/` passam direto. Cache Storage e compartilhado
 * entre todos os logins do mesmo navegador; guardar resposta autenticada ali
 * entrega dado de uma conta para a proxima que entrar na maquina.
 */
const STATIC_CACHE = 'sentinela-static-v2';
const DYNAMIC_CACHE = 'sentinela-dynamic-v2';

const STATIC_ASSETS = ['/', '/index.html', '/manifest.json', '/offline.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => ![STATIC_CACHE, DYNAMIC_CACHE].includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  // Dado autenticado nunca entra em cache.
  if (url.pathname.startsWith('/rest/') || url.pathname.startsWith('/functions/')) {
    return;
  }

  if (
    request.destination === 'image' ||
    request.destination === 'font' ||
    request.destination === 'style' ||
    request.destination === 'script'
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            caches.open(DYNAMIC_CACHE).then((cache) => cache.put(request, response.clone()));
            return response;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(request).catch(() =>
      caches.match(request).then((cached) => cached || caches.match('/offline.html'))
    )
  );
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};

  event.waitUntil(
    self.registration.showNotification(payload.title || 'Sentinela', {
      body: payload.body || '',
      icon: payload.icon || '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: payload.tag,
      data: Object.assign({ url: payload.url || '/' }, data),
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || '/';
  const targetUrl = new URL(rawUrl, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === targetUrl && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return undefined;
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
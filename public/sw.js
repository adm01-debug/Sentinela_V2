/* global self, caches */
/*
 * Trampolim de saida do service worker antigo.
 *
 * O `sw.js` original respondia TODO `fetch` a partir do cache, inclusive
 * `/rest/v1/` autenticado: quem o tem registrado ve HTML velho e resposta de
 * uma conta servida para a proxima que entrar no navegador. Como o HTML velho
 * nao registra o `sw-enhanced.js`, esse usuario fica preso para sempre.
 *
 * Este arquivo nao cacheia nada: no primeiro update-check ele limpa os caches
 * antigos, se desregistra e recarrega as abas abertas. A proxima carga vem da
 * rede (HTML atual), que ja registra `/sw-enhanced.js`.
 */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((janelas) => janelas.forEach((janela) => janela.navigate(janela.url)))
  );
});

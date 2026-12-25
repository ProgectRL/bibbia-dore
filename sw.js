// Il libro resta leggibile senza rete. I file del sito si aggiornano appena c'è connessione;
// le tavole, che non cambiano, vengono conservate man mano. Cambiare V quando si sostituisce una tavola.
const V = "bibbia-dore-1";
const BASE = ["./", "index.html", "dedica.html", "css/stile.css", "js/libro.js", "dati/tavole.js", "dati/testi.js", "dati/misure.js", "dati/albero.js", "dati/dedica.js",
  "vendor/page-flip.browser.js", "manifest.webmanifest", "img/copertina-luce.webp", "img/icona-luce-192.png",
  "albero/", "albero/index.html", "albero/stile.css", "albero/albero.js", "albero/dati.js", "albero/caratteri/cormorant-garamond-latin-600-normal.woff2", "albero/caratteri/eb-garamond-latin-400-italic.woff2", "albero/caratteri/eb-garamond-latin-400-normal.woff2", "albero/caratteri/eb-garamond-latin-600-normal.woff2",
  "fonts/eb-garamond-latin-400-normal.woff2", "fonts/eb-garamond-latin-400-italic.woff2", "fonts/eb-garamond-latin-600-normal.woff2",
  "fonts/eb-garamond-greek-400-normal.woff2", "fonts/eb-garamond-greek-ext-400-normal.woff2", "fonts/david-libre-hebrew-400-normal.woff2",
  "fonts/cormorant-garamond-latin-500-normal.woff2", "fonts/cormorant-garamond-latin-500-italic.woff2", "fonts/cormorant-garamond-latin-600-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith("bibbia-dore-") && n !== V).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fissa = /\/(img|fonts|vendor|caratteri)\//.test(u.pathname);
  e.respondWith(caches.open(V).then(async c => {
    const salva = r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; };
    const pronta = await c.match(e.request, { ignoreSearch: true });
    if (fissa) return pronta || fetch(e.request).then(salva);
    try { return salva(await fetch(e.request)); } catch (err) { if (pronta) return pronta; throw err; }
  }));
});
// Dopo l'apertura il libro chiede di mettere da parte tutte le tavole della misura da pagina.
self.addEventListener("message", e => {
  if (!Array.isArray(e.data)) return;
  e.waitUntil(caches.open(V).then(async c => {
    for (const f of e.data) if (!(await c.match(f))) { try { await c.add(f); } catch { return; } }
  }));
});

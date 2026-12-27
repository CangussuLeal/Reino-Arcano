/* Jogo sem internet. Ao atualizar o jogo, mude o número da versão. */
const VERSAO = "reino-v4";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest", "estilo.css", "artes.js", "dados.js", "ia.js", "regras.js", "tela.js", "icone-192.png", "icone-512.png", "agua.webp", "arvore.webp", "coruja.webp", "dragao.webp", "fenix.webp", "fogo.webp", "golem.webp", "grifo.webp", "leao.webp", "lobo.webp", "rocha.webp", "serpente.webp", "tigre.webp", "unicornio.webp", "urso.webp"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSAO).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true})));
});

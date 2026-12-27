/* Jogo sem internet. Ao atualizar o jogo, mude o número da versão. */
const VERSAO = "reino-v5";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest", "estilo.css", "dados.js", "imagens.js", "artes.js", "regras.js", "ia.js", "tela.js", "icone-192.png", "icone-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSAO).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true})));
});

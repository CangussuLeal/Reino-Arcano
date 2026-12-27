/* Jogo sem internet. Ao atualizar o jogo, mude o número da versão. */
const VERSAO = "reino-v3";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest", "css/estilo.css", "js/artes.js", "js/dados.js", "js/ia.js", "js/regras.js", "js/tela.js", "assets/icones/icone-192.png", "assets/icones/icone-512.png", "assets/personagens/agua.webp", "assets/personagens/arvore.webp", "assets/personagens/coruja.webp", "assets/personagens/dragao.webp", "assets/personagens/fenix.webp", "assets/personagens/fogo.webp", "assets/personagens/golem.webp", "assets/personagens/grifo.webp", "assets/personagens/leao.webp", "assets/personagens/lobo.webp", "assets/personagens/rocha.webp", "assets/personagens/serpente.webp", "assets/personagens/tigre.webp", "assets/personagens/unicornio.webp", "assets/personagens/urso.webp"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSAO).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch:true})));
});

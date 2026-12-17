// Guarda o site no aparelho para abrir sem internet. Rede primeiro: com
// conexão, vê a versão nova; sem conexão, usa a última que funcionou.
const CACHE = "estante-v1";

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.add("./")));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(caches.keys().then((nomes) =>
    Promise.all(nomes.filter((nome) => nome !== CACHE).map((nome) => caches.delete(nome)))));
  self.clients.claim();
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  evento.respondWith(fetch(request).then((resposta) => {
    const copia = resposta.clone();
    void caches.open(CACHE).then((cache) => cache.put(request, copia));
    return resposta;
  }).catch(() => caches.match(request).then((guardada) => guardada ?? caches.match("./"))));
});

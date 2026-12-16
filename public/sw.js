// Dentro do app da Play Store (origem https://localhost) o service
// worker só prendia a versão antiga em cache e os testadores nunca
// recebiam a atualização. Lá ele se autodestrói: limpa os caches,
// se desregistra e recarrega a página já sem ele.
// Na web (Vercel) o comportamento continua o mesmo de antes.
const NO_APP_NATIVO = self.location.hostname === "localhost";

if (NO_APP_NATIVO) {
  self.addEventListener("install", () => {
    self.skipWaiting();
  });
  self.addEventListener("activate", (event) => {
    event.waitUntil(
      (async () => {
        const nomes = await caches.keys();
        await Promise.all(nomes.map((nome) => caches.delete(nome)));
        await self.registration.unregister();
        const clientes = await self.clients.matchAll({ type: "window" });
        await Promise.all(
          clientes.map((cliente) => cliente.navigate(cliente.url).catch(() => {}))
        );
      })()
    );
  });
} else {
  const CACHE_NAME = "irontrack-v1";
  self.addEventListener("install", (event) => { self.skipWaiting(); });
  self.addEventListener("activate", (event) => { event.waitUntil(clients.claim()); });
  self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
  });
}

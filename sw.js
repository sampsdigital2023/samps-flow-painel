// Service worker do Samps Flow: guarda só a "casca" do painel (HTML, ícones, fontes do próprio site)
// para abrir rápido e funcionar como aplicativo. Dados (Supabase, Meta) NUNCA passam pelo cache.
const CACHE = "samps-flow-v1";
const CASCA = ["./", "./index.html", "./manifest.webmanifest", "./assets/app-192.png", "./assets/app-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Só GET do próprio site. Supabase, Meta, CDN e qualquer outro domínio vão direto para a rede.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // Rede primeiro: sempre pega a versão nova do painel; o cache só entra se estiver sem internet.
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && res.type === "basic") { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});

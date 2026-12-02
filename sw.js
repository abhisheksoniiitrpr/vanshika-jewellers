const CACHE_NAME = "vj-billing-v1";
const CORE_ASSETS = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.hostname.includes("script.google.com") || u.hostname.includes("script.googleusercontent.com")) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200 && (u.origin === self.location.origin || u.hostname.includes("cdnjs.cloudflare.com"))) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then((c) => c || caches.match("./index.html")))
  );
});

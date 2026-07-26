const CACHE_NAME = "study-planner-v1";

const APP_SHELL = [
  "/PWA/",
  "/PWA/index.html",
  "/PWA/pages/tasks.html",
  "/PWA/pages/task-form.html",
  "/PWA/styles.css",
  "/PWA/app.js",
  "/PWA/assets/accessibility-widget.js",
  "/PWA/manifest.json",
  "/PWA/node_modules/bootstrap/dist/css/bootstrap.min.css",
  "/PWA/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          return networkResponse;
        })
        .catch(() => {
          if (event.request.destination === "document") {
            return caches.match("/PWA/index.html");
          }
          return new Response("Offline", { status: 503, statusText: "Offline" });
        });
    })
  );
});
const CACHE_NAME = "veda-campus-v1";

const FILES = [
  "./",
  "./index.html",
  "./login.html",
  "./register.html",
  "./dashboard.html"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES);
    })
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
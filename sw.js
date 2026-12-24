
// FIREBASE CLOUD MESSAGING
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyA9-BwWIHpwt0yEdTmfdjpUYsdyDdO9v94",
  authDomain: "veda-campus-febaf.firebaseapp.com",
  projectId: "veda-campus-febaf",
  storageBucket: "veda-campus-febaf.firebasestorage.app",
  messagingSenderId: "936660734120",
  appId: "1:936660734120:web:3275da2767f8066c4c329d"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const title = payload.notification?.title ||
                payload.data?.title || "VEDA Campus";

  self.registration.showNotification(title, {
    body: payload.notification?.body ||
          payload.data?.body || "You have a new college update.",
    icon: "./icons/icon-192.png",
    badge: "./icons/icon-192.png",
    data: {
      url: payload.data?.url || "./student-dashboard.html"
    }
  });
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "./student-dashboard.html",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin)) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});

// EXISTING VEDA CACHE SYSTEM
const CACHE_NAME = "veda-campus-v4";

const FILES = [
  "./",
  "./index.html",
  "./login.html",
  "./register.html",
  "./manifest.json",
  "./veda-campus-bg.jpg",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      for (const file of FILES) {
        try {
          await cache.add(file);
        } catch (error) {
          console.log("Cache skipped:", file);
        }
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache =>
              cache.put(event.request, copy)
            );
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then(response =>
            response || caches.match("./index.html")
          )
        )
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (
          response.ok &&
          new URL(event.request.url).origin === self.location.origin
        ) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put(event.request, copy)
          );
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

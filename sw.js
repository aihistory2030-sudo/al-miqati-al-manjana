const CACHE_NAME = "masjid-algeria-tv-v20";
const ASSETS = [
  "./",
  "./index.html",
  "./remote.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/wilayas.js",
  "./js/prayer-engine.js",
  "./js/weather.js",
  "./js/mosque-scenes.js",
  "./js/pro-features.js",
  "./js/hisn-content.js",
  "./js/app.js",
  "./assets/wallpapers/nabawi-twilight.jpg",
  "./assets/wallpapers/white-marble-mosque.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

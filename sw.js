const CACHE_NAME = "masjid-algeria-tv-v28";
const ASSETS = [
  "./",
  "./index.html",
  "./remote.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/wilayas.js",
  "./js/communes.js",
  "./js/adhan-presets.js",
  "./js/prayer-engine.js",
  "./js/weather.js",
  "./js/mosque-scenes.js",
  "./js/pro-features.js",
  "./js/hisn-content.js",
  "./js/app.js",
  "./assets/wallpapers/haram-makkah.jpg",
  "./assets/wallpapers/nabawi-twilight.jpg",
  "./assets/wallpapers/aqsa-quds.jpg",
  "./assets/wallpapers/djamaa-el-djazair.jpg",
  "./assets/wallpapers/sheikh-zayed.jpg",
  "./assets/wallpapers/hassan-ii.jpg",
  "./assets/wallpapers/blue-mosque.jpg",
  "./assets/wallpapers/white-marble-mosque.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-First: يُحمّل أحدث إصدار دائماً عند توفر الإنترنت، ويعود للكاش تلقائياً بدون إنترنت
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

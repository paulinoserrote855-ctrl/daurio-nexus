const CACHE_NAME = "daurio-nexus-v1";
const FICHEIROS = ["./", "./index.html", "./style.css", "./script.js", "./manifest.json"];

self.addEventListener("install", (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(FICHEIROS)));
});

self.addEventListener("fetch", (e) => {
    e.respondWith(
        caches.match(e.request).then((resp) => resp || fetch(e.request))
    );
});

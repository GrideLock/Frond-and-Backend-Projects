const CACHE_NAME = "biochat-shell-v3";
const APP_SHELL_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_FILES))
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((oldKey) => caches.delete(oldKey))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Never cache live API or WebSocket endpoints — let script.js handle offline queue & cache
    if (
        url.pathname.startsWith("/rooms") ||
        url.pathname.startsWith("/contacts") ||
        url.pathname.startsWith("/calls") ||
        url.pathname.startsWith("/auth") ||
        url.pathname.startsWith("/ws") ||
        url.pathname.startsWith("/health")
    ) {
        return;
    }

    // Network-first for app shell files, falling back to cache when completely offline
    if (url.origin === self.location.origin) {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    const copy = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    return networkResponse;
                })
                .catch(() => caches.match(request).then((cached) => cached || caches.match("./")))
        );
    }
});

const CACHE_NAME = "biochat-shell-v13";
const APP_SHELL_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png",
    "./icon.svg"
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

    // Never cache live API, auth, signaling, or WebSocket endpoints
    if (
        url.pathname.startsWith("/rooms") ||
        url.pathname.startsWith("/contacts") ||
        url.pathname.startsWith("/calls") ||
        url.pathname.startsWith("/call-links") ||
        url.pathname.startsWith("/rtc-config") ||
        url.pathname.startsWith("/push") ||
        url.pathname.startsWith("/auth") ||
        url.pathname.startsWith("/.well-known") ||
        url.pathname.startsWith("/ws") ||
        url.pathname.startsWith("/health")
    ) {
        return;
    }

    // Network-first (bypassing stale HTTP disk cache) for app shell files, falling back to SW cache offline
    if (url.origin === self.location.origin) {
        event.respondWith(
            fetch(request, { cache: "no-store" })
                .then((networkResponse) => {
                    if (!networkResponse || !networkResponse.ok) {
                        throw new Error(`HTTP ${networkResponse ? networkResponse.status : 0}`);
                    }
                    const copy = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    return networkResponse;
                })
                .catch(() => caches.match(request).then((cached) => cached || caches.match("./")))
        );
    }
});

// Free Web Push notification handler (wakes phone for incoming calls & messages)
self.addEventListener("push", (event) => {
    let data = {
        title: "BioChat",
        body: "Incoming call or new message",
        url: "/",
        tag: "biochat-alert"
    };

    if (event.data) {
        try {
            data = { ...data, ...event.data.json() };
        } catch (err) {
            data.body = event.data.text() || data.body;
        }
    }

    event.waitUntil(
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: "./icon-192.png",
            badge: "./icon-192.png",
            tag: data.tag,
            renotify: true,
            requireInteraction: true,
            vibrate: [300, 150, 300, 150, 400],
            data: { url: data.url || "/" }
        })
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) || "/";

    event.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientsList) => {
            for (const client of clientsList) {
                if ("focus" in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(targetUrl);
            }
            return undefined;
        })
    );
});

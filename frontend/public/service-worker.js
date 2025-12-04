// sw.js — dev-версия: ничего не кэширует
self.addEventListener("install", (event) => {
    // сразу активируемся
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    // берём под контроль открытые вкладки
    event.waitUntil(self.clients.claim());
});

// pass-through: не перехватываем и не кэшируем
self.addEventListener("fetch", () => {
    /* no-op */
});

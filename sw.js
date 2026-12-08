// FILE 4: sw.js
// © Copyright 2026 Subin Khullar. All rights reserved.

const CACHE_NAME = 'dear-diary-life-os-v2.0.26';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/StorageService.js',
  './js/ThemeManager.js',
  './js/GamificationEngine.js',
  './js/JournalManager.js',
  './js/SecondBrainManager.js',
  './js/LifeGraphEngine.js',
  './js/WellnessAndMoodManager.js',
  './js/AnalyticsAndLegacyEngine.js',
  './js/SecurityAndNotificationService.js',
  './js/DearDiaryApp.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return networkResponse;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});

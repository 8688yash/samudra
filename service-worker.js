const CACHE = 'samudra-shell-v25';
const SHELL = ['./', './index.html', './styles.css', './question-bank.css', './publication-library.css', './knowledge-centre.css', './app-overrides.css', './knowledge-data.js', './maritime-publications.js', './maritime-content.js', './maritime-content-extra.js', './maritime-content-expanded.js', './maritime-hierarchy.js', './maritime-detail-notes.js', './maritime-reference-2026.js', './maritime-local-curriculum.js', './maritime-local-systems.js', './maritime-topic-categorizer.js', './calculators.js', './online-ai.js', './app.js', './assistant-routing.js', './learning.js', './question-bank.js', './exam-engine.js', './publication-library.js', './model-ui.js', './auth.js', './vendor/mammoth.browser.min.js', './vendor/document-tools.bundle.js', './vendor/model-manager.bundle.js', './vendor/pdf.worker.mjs', './manifest.webmanifest', './icon.svg', './logo.png', './logo-192.png', './assets/knowledge/deck-navigation.jpg', './assets/knowledge/cargo-operations.jpg', './assets/knowledge/engineering.jpg', './assets/knowledge/safety-emergency.jpg', './assets/knowledge/rules-environment.jpg', './assets/knowledge/ship-study.jpg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin || new URL(request.url).pathname.startsWith('/api/')) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (!response || !response.ok) return response;
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(request, copy));
    return response;
  }).catch(() => request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});

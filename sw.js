// Garde toute la page dans le téléphone, pour l'ouvrir sans réseau. Changer VERSION à chaque nouvelle page.
const VERSION = 'essai-2';
const FICHIERS = ["./","drive.js","essai.css","essai.js","icone-180.png","icone-512.png","js/ciqual.js","js/courses.js","js/enseignes.js","js/familles.js","js/fiche.js","js/format.js","js/mesure.js","js/modele.js","js/offres.js","js/partage.js","js/recettes.js","js/reperes-prix.js","js/reserve.js","js/verdict.js","manifest.webmanifest","polices/archivo.woff2","polices/hanken-grotesk.woff2","polices/Licences.txt"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Seules les anciennes copies de cet essai partent : la même adresse peut servir à d'autres pages.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('essai-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/reseau.txt')) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r ?? fetch(e.request)));
});

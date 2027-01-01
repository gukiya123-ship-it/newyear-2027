/* 2027 통합 런처 — service worker
 * - 자기 접두사(minkkung-2027-) 캐시만 정리한다. 하위 앱(fm- · ifrs- · fda- · opic-trainer-) 캐시는 건드리지 않는다.
 * - 하위 앱 경로(/audit-runner/ · /arena/ · /fm/ · /ifrs/ · /career/ · /fda/ · /audit-sim/)는 가로채지 않고 그대로 통과시킨다.
 */
const CACHE_PREFIX = 'minkkung-2027-';
const CACHE_NAME = CACHE_PREFIX + 'v2.1.0';

/* 하위 앱 경로(스코프 기준 상대 경로). 여기 해당하면 이 SW는 손대지 않는다. */
const SUB_APPS = [
  'audit-runner/',
  'arena/',
  'fm/',
  'ifrs/',
  'career/',
  'fda/',
  'audit-sim/',
];

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './apps.js',
  './app.js',
  './manifest.webmanifest',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

const SCOPE_URL = new URL(self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname; // 예: /newyear-2027/
const SUB_APP_PATHS = SUB_APPS.map((rel) => new URL(rel, SCOPE_URL).pathname);

function isSubApp(pathname) {
  return SUB_APP_PATHS.some(
    (prefix) => pathname === prefix.slice(0, -1) || pathname.startsWith(prefix)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'GET_VERSION' && event.source) {
    event.source.postMessage({ type: 'VERSION', cache: CACHE_NAME });
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 하위 앱 경로는 가로채지 않는다 (각 앱의 자체 SW/네트워크가 처리).
  if (isSubApp(url.pathname)) return;

  // 런처 밖의 같은 출처 경로도 그대로 통과.
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;
  const rel = url.pathname.slice(SCOPE_PATH.length);

  if (request.mode === 'navigate') {
    // 런처 문서 요청만 처리한다.
    if (rel !== '' && rel !== 'index.html') return;
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put('./index.html', copy))
              .catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.match('./index.html'))
            .then((cached) => cached || caches.match('./'))
            .then((cached) => cached || Response.error())
        )
    );
    return;
  }

  // 런처 자산: 이 SW의 캐시에서만 찾는다.
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              cache.put(request, copy).catch(() => {});
            }
            return response;
          })
          .catch(() => Response.error());
      })
    )
  );
});

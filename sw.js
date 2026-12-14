// 앱 화면을 폰에 저장해 통신이 끊겨도 열리게 합니다.
// 화면을 수정해 다시 올릴 때는 아래 버전을 index.html 의 APP_VERSION 과 같게 올려주세요.
const CACHE = 'workreport-1.3.4';
const ASSETS = [
  './', './index.html', './config.js', './manifest.webmanifest',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-512-maskable.png'
];

self.addEventListener('install', (e) => {
  // 브라우저 임시 저장본을 거치지 않고 GitHub 에서 새로 받아 저장
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // 서버 전송은 관여하지 않음

  // 항상 최신 파일을 먼저 받고(임시 저장본 무시), 통신이 안 될 때만 폰에 저장된 화면 사용
  e.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((r) => r || caches.match('./index.html')))
  );
});

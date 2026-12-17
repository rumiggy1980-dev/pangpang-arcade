/* 팡팡 미니게임 모음집 - Service Worker
 * PWABuilder / Google Play(TWA) 오프라인 요구사항 충족용
 * 전략
 *  - 설치 시: 앱 셸(홈, 게임 4종, 개인정보처리방침, 매니페스트, 아이콘)을 미리 캐시
 *  - 탐색 요청: 네트워크 우선 → 실패 시 캐시 → 그래도 없으면 index.html 폴백
 *  - 그 외 GET: 캐시 우선 + 백그라운드 갱신(stale-while-revalidate)
 *  - 외부 CDN(Tailwind, Google Fonts): 한 번 받은 뒤 캐시에 보관
 */

const CACHE_VERSION = 'pangpang-arcade-v1';
const APP_SHELL = [
    './',
    './index.html',
    './privacy.html',
    './manifest.json',
    './games/pingpong.html',
    './games/fruit-pair.html',
    './games/watermelon.html',
    './games/evolution.html',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/icon-192-maskable.png',
    './icons/icon-512-maskable.png'
];

/* ── 설치: 앱 셸 캐시 ── */
self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_VERSION);
            // 개별 add는 하나만 실패해도 전체가 실패하므로 항목별로 시도
            await Promise.all(
                APP_SHELL.map((url) =>
                    cache.add(new Request(url, { cache: 'reload' })).catch((err) => {
                        console.warn('[SW] 캐시 실패:', url, err);
                    })
                )
            );
            await self.skipWaiting();
        })()
    );
});

/* ── 활성화: 이전 버전 캐시 정리 ── */
self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys();
            await Promise.all(
                keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))
            );
            if (self.registration.navigationPreload) {
                try { await self.registration.navigationPreload.disable(); } catch (e) {}
            }
            await self.clients.claim();
        })()
    );
});

/* ── 요청 가로채기 ── */
self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // 탐색(HTML 페이지 이동): 네트워크 우선, 실패 시 캐시 → index.html
    if (request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    const fresh = await fetch(request);
                    const cache = await caches.open(CACHE_VERSION);
                    cache.put(request, fresh.clone()).catch(() => {});
                    return fresh;
                } catch (err) {
                    const cache = await caches.open(CACHE_VERSION);
                    const cached = (await cache.match(request, { ignoreSearch: true })) ||
                                   (await cache.match('./index.html'));
                    return cached || new Response(
                        '<h1>오프라인 상태입니다</h1><p>인터넷에 연결한 뒤 다시 열어주세요.</p>',
                        { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 200 }
                    );
                }
            })()
        );
        return;
    }

    // 외부 CDN(폰트, Tailwind 등): 30일 흉내 없이 캐시 우선 + 갱신
    if (url.origin !== self.location.origin) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(CACHE_VERSION + '-ext');
                const cached = await cache.match(request);
                const network = fetch(request)
                    .then((response) => {
                        if (response && (response.ok || response.type === 'opaque')) {
                            cache.put(request, response.clone()).catch(() => {});
                        }
                        return response;
                    })
                    .catch(() => null);
                return cached || (await network) || Response.error();
            })()
        );
        return;
    }

    // 동일 출처 정적 자산: 캐시 우선 + 백그라운드 갱신
    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE_VERSION);
            const cached = await cache.match(request, { ignoreSearch: true });

            const networkPromise = fetch(request)
                .then((response) => {
                    if (response && response.ok) {
                        cache.put(request, response.clone()).catch(() => {});
                    }
                    return response;
                })
                .catch(() => null);

            if (cached) {
                event.waitUntil(networkPromise);
                return cached;
            }
            const fresh = await networkPromise;
            return fresh || Response.error();
        })()
    );
});

/* ── 메시지: 즉시 업데이트 요청 지원 ── */
self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

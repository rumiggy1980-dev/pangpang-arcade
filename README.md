# 🎮 팡팡 미니게임 모음집 (팡팡 아케이드) — 구글 플레이 출시 패키지

4개의 HTML5 미니게임을 하나의 PWA 앱으로 묶은 패키지입니다.
이 폴더를 웹에 올리고 PWABuilder로 감싸면 `.aab`가 나오고, 그대로 구글 플레이 콘솔에 업로드할 수 있습니다.

## 폴더 구조

```
google-play-arcade-pack/
├─ index.html                 아케이드 런처(홈) — 게임 4종 카드 + 개인정보처리방침 링크
├─ privacy.html               구글 플레이 등록용 개인정보처리방침
├─ manifest.json              PWA 매니페스트 (이름/색상/아이콘/바로가기)
├─ sw.js                      서비스 워커 (앱 셸 캐시 + 오프라인 폴백)
├─ games/
│  ├─ pingpong.html           🏓 탁구공 팡팡!
│  ├─ fruit-pair.html         🍇 과일 짝꿍 바운스!
│  ├─ watermelon.html         🍉 수박 만들기!
│  └─ evolution.html          🧬 인류 진화: 신의 영역
├─ icons/
│  ├─ icon-512.png            512x512 (플레이 스토어 앱 아이콘)
│  ├─ icon-192.png            192x192
│  ├─ icon-512-maskable.png   안드로이드 마스커블 아이콘
│  └─ icon-192-maskable.png
└─ store-assets/
   ├─ feature-graphic.png     1024x500 (플레이 스토어 그래픽 이미지)
   └─ listing.txt             스토어 등록 문구 + 출시 전 체크리스트
```

## 로컬에서 확인하는 방법

폴더 안에서 정적 서버를 띄우면 서비스 워커까지 그대로 테스트할 수 있습니다.

```bash
cd google-play-arcade-pack
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080 접속
```

## 출시 순서 (요약)

1. **이 폴더를 웹에 공개** — GitHub Pages / Netlify Drop / Vercel 등 (HTTPS 필수)
2. **문의 이메일** — `privacy.html`, `index.html`에 `rumiggy1980@gmail.com`이 입력되어 있음 (다른 주소로 바꾸려면 두 파일에서 수정)
3. **PWABuilder** (https://www.pwabuilder.com) → 공개 URL 입력 → `Package for stores` → Android
   - Package ID: `com.pangpang.arcade` (예시, 한 번 정하면 변경 불가)
   - App name: 팡팡 미니게임 모음집 / 버전 1.0.0
   - 생성된 `.aab` + `assetlinks.json` + 서명 키를 내려받아 보관
4. **구글 플레이 콘솔** (https://play.google.com/console) → 앱 만들기 → `.aab` 업로드
5. **스토어 등록정보** — `store-assets/listing.txt`의 문구를 그대로 복사, 아이콘/그래픽 이미지 업로드,
   스크린샷 2장 이상 촬영해 업로드
6. **앱 콘텐츠** — 개인정보처리방침 URL, 광고 없음, 콘텐츠 등급 설문, 데이터 보안 신고
7. **테스트 트랙** → 프로덕션 출시 (개인 계정은 비공개 테스트 12명·14일 요구될 수 있음)

자세한 체크리스트는 `store-assets/listing.txt` 맨 아래를 참고하세요.

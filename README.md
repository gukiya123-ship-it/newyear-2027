# 2027 통합 런처 — 내 앱 모음집 (All-in-One Hub)

지금까지 만든 웹앱·PWA·APK를 한 화면에서 카테고리로 거르고 검색해서 바로 여는 모바일 퍼스트 PWA 런처.

## 라이브

- https://gukiya123-ship-it.github.io/newyear-2027/

## 기능

- **D-day 배지 3개**: `CPA 2차 (2027-06-26)` · `FDA 13회 접수 (2027-01-14)` · `FDA 13회 시험 (2027-01-23)` — KST 기준 실시간 계산(하드코딩 없음)
- **카테고리 필터 탭**: 전체 / CPA 수험 / 자격·커리어 / AI·자동화 / 생활·도구 / 게임·아카이브 (탭마다 개수 표시)
- **빠른 검색**: 앱 이름·설명·태그·타입·버전을 공백으로 나눈 여러 낱말로 동시 검색 (대소문자 무시), `✕`로 지우기, 결과 없으면 안내
- **앱 카드**: 아이콘 · 이름 · 한 줄 설명 · 타입 배지(`PWA` / `웹앱` / `APK` / `게임`) · 확인된 버전 · 태그 · `바로 열기 →`
  - 웹앱과 APK가 같이 있으면 카드 안에 `APK 받기 ↓` 보조 링크
  - APK 단독 앱은 카드 전체가 APK 다운로드 링크
- **다크 기본 / 라이트 토글**: 선택은 `localStorage`에 저장, 첫 페인트 전에 적용
- **PWA**: `manifest.webmanifest` + 아이콘 + `sw.js` 오프라인 캐시, 홈 화면 바로가기 3개
- **서비스 워커 안전 규칙**:
  - `activate`에서 자기 접두사(`minkkung-2027-`) 캐시만 정리 — `fm-` · `ifrs-` · `fda-` · `opic-trainer-` 등 하위 앱 캐시는 보존
  - `/audit-runner/` · `/arena/` · `/fm/` · `/ifrs/` · `/career/` · `/fda/` · `/audit-sim/` 요청은 가로채지 않고 통과

## 앱 목록 (31개)

| # | 카테고리 | 앱 | 타입 | 버전 | 주소 |
|---|---------|----|------|------|------|
| 01 | CPA 수험 | 🏆 CPA 풀이 | PWA | v1.4.0 | https://gukiya123-ship-it.github.io/cpa-study/ |
| 02 | CPA 수험 | ✅ CPA 2차 O·△·X (NEW) | PWA | v1.1.0 | https://gukiya123-ship-it.github.io/cpa-2nd-ox/ |
| 03 | CPA 수험 | 🗓️ CPA 6개월 점검 | PWA + APK | PWA v2.1.6 · APK v1.0.7 | https://gukiya123-ship-it.github.io/cpa-6m-tracker/ · [APK](https://github.com/gukiya123-ship-it/cpa-6m-tracker/releases/download/android-v1.0.7/cpa6m-tracker-v1.0.7.apk) |
| 04 | CPA 수험 | 📒 중급회계 마스터 | PWA | v1.0.1 | `./ifrs/` |
| 05 | CPA 수험 | 📊 재무관리 마스터 | PWA | v1.0.1 | `./fm/` |
| 06 | CPA 수험 | 📘 회계감사·원가 마스터 | PWA | v1.0.0 | https://gukiya123-ship-it.github.io/cpa-audit-cost-master/ |
| 07 | CPA 수험 | ⚡ 감사 실행기 | 웹앱 | — | `./audit-runner/` |
| 08 | CPA 수험 | 🎧 회계감사 2인 팟캐스트 | PWA | v1.0.0 | https://gukiya123-ship-it.github.io/cpa-audit-podcast/ |
| 09 | CPA 수험 | 🎙️ 하끝 구술 퀴즈 | PWA | v1.1.0 | https://gukiya123-ship-it.github.io/hakkeut-voice/ |
| 10 | CPA 수험 | 📝 시험연습 | 웹앱 | — | https://gukiya123-ship-it.github.io/exam-practice/ |
| 11 | 자격·커리어 | 📈 FDA 2급 트레이너 | PWA | v1.0.0 | `./fda/` |
| 12 | 자격·커리어 | 🎤 OPIc IH · Big 4 면접 | PWA | v1.0.0 | `./career/` |
| 13 | AI·자동화 | 📋 피클 비서실 | PWA | — | https://gukiya123-ship-it.github.io/pickle-office/ |
| 14 | AI·자동화 | 💻 Code Studio | PWA | v1.3.4 | https://gukiya123-ship-it.github.io/code-studio/ |
| 15 | AI·자동화 | 🖥️ PC 원격제어 | PWA | v3.5.14 (에이전트 v3.7.0) | https://gukiya123-ship-it.github.io/pc-remote/ |
| 16 | AI·자동화 | 📣 꾸기 호출기 (NEW) | APK | v1.0.4 | https://gukiya123-ship-it.github.io/pickle-office/kkugiwake/KkugiWake-v1.0.4.apk |
| 17 | AI·자동화 | 💬 TalkBridge (톡브릿지) | APK | v0.1.2 | https://gukiya123-ship-it.github.io/pickle-office/talkbridge/TalkBridge-v0.1.2.apk |
| 18 | AI·자동화 | 🌼 데이지 (폰유즈) | APK | v0.1.03 | https://github.com/gukiya123-ship-it/OpenPhoneUse/raw/refs/heads/release/v0.1.03-apk/OpenPhoneUse-v0.1.03.apk |
| 19 | AI·자동화 | 🪂 SkyLive | APK | v1.0.3 | Google Drive 다운로드 (`pickle-office/skylive/latest.json`) |
| 20 | 생활·도구 | 🌙 ClearDay | PWA | v1.2.0 | https://gukiya123-ship-it.github.io/clearday/ |
| 21 | 생활·도구 | 🔊 SayText | PWA | v45 | https://gukiya123-ship-it.github.io/saytext/ |
| 22 | 생활·도구 | 🎻 Classic Hall | PWA | v2.1.0 | https://gukiya123-ship-it.github.io/classic-hall/ |
| 23 | 생활·도구 | 🪷 즉문즉설 | PWA | v1.0.2 | https://gukiya123-ship-it.github.io/jeukmun/ |
| 24 | 생활·도구 | ⌨️ FlowType | APK | v1.0.2 | Google Drive 다운로드 (`pickle-office/flowtype/latest.json`) |
| 25 | 생활·도구 | 🎁 기념일 챙김 | 웹앱 | — | https://gukiya123-ship-it.github.io/anniversary-care./ |
| 26 | 생활·도구 | 🌲 DearTree — 눈빛 숲마을 | PWA | — | https://gukiya123-ship-it.github.io/deartree-original/ |
| 27 | 게임·아카이브 | 🎮 신입 회계사 첫 출근 게임 | 게임 | — | `./audit-sim/` |
| 28 | 게임·아카이브 | 🔥 AI 4대장 토론 아레나 | 게임 | — | `./arena/` |
| 29 | 게임·아카이브 | 🌲 DearTree 눈빛 숲 공방 (원본, 구버전) | PWA | — | https://gukiya123-ship-it.github.io/dear-tree/ |
| 30 | 게임·아카이브 | 🌲 DearTree 친구 초대 마을 (구버전) | PWA | — | https://gukiya123-ship-it.github.io/deartree-workshop/ |
| 31 | 게임·아카이브 | 🧩 MiniAside (중단) | APK | v0.2.3 | Google Drive 다운로드 (`pickle-office/mini-aside/latest.json`) |

> 타입 구분: `PWA`=매니페스트+서비스워커 있는 설치형 웹앱, `웹앱`=단일 HTML 웹앱, `APK`=안드로이드 설치 파일, `게임`=게임·리플레이.
> 구버전·중단 항목은 카드에 상태 배지로 표시한다.

### 모음집에서 뺀 것 (앱이 아니거나 공개 주소가 없음)

- **피클 미니앱**(투자·카드 실적 트래커, 미국주식 매매전략 계산기, AI 비서 회의방, 토스증권 실시간 현황, PC 원격제어 미니앱) — 피클 앱 안에서만 `pickle://mini-app?id=…`로 열리는 내부 미니앱이라 공개 웹 주소가 없다.
- **피클데스크 작업함** — Google Sheets 운영 시트.
- **피클 초대장** — 앱이 아니라 초대 링크를 공개 사이트에 배포한 활동 기록.
- **Maka**(Mika 포크) — 공개 다운로드 링크가 없다(드라이브 비공개 파일).
- **SkyLive** v1.0.3은 공개 저장소가 아니라 `pickle-office`의 `latest.json`이 가리키는 Google Drive 파일로 배포한다.

## 새 앱이 생기면 (전진소급 규칙)

`apps.js`의 `LAUNCHER_APPS`에 항목 하나만 추가하면 카드·카테고리 탭 개수·검색이 전부 자동으로 붙는다.
버전을 올릴 때는 `apps.js`의 `version`(과 `apk.version`)을 고치고, `sw.js`의 `CACHE_NAME`을 한 단계 올린다.
링크가 살아 있는지는 `scripts/check_links.py`로 한 번에 확인한다.

## 구조

```
index.html             런처 화면 (D-day 3개 · 검색창 · 카테고리 탭 · 카드 그리드)
apps.js                앱 목록 단일 데이터 파일 (31개)
app.js                 카드 렌더링 · 필터/검색 · D-day 실시간 계산 · 테마 토글 · SW 등록
styles.css             다크 기본 · 라이트 테마 · 모바일/태블릿/데스크톱 레이아웃
manifest.webmanifest   PWA 매니페스트 (상대경로 id/scope/start_url)
sw.js                  서비스 워커 (minkkung-2027- 캐시만 관리, 하위 앱 경로 패스스루)
icons/                 앱 아이콘 (192/512/maskable/apple-touch/favicon)
scripts/make_icons.py  아이콘 생성 스크립트
scripts/check_links.py apps.js의 모든 링크 HTTP 상태 점검
audit-runner/ arena/ fm/ ifrs/ career/ fda/ audit-sim/   하위 앱 (각자 디렉터리)
```

## 로컬 실행

```bash
python3 -m http.server 8080
# http://localhost:8080/
python3 scripts/check_links.py   # 링크 상태 점검
```

개인정보·토큰 없이 정적 파일만으로 동작하며, 외부 스크립트나 외부 폰트를 불러오지 않는다.
비공개 저장소(`kkugi-wake`, `talk-bridge`)의 링크는 걸지 않고 공개 APK 주소만 쓴다.

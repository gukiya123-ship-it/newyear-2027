# 2027 통합 런처 (All-in-One Hub)

2027년 매일 쓰는 10개 앱을 한 화면에서 바로 여는 모바일 퍼스트 PWA 런처.

## 라이브

- https://gukiya123-ship-it.github.io/newyear-2027/

## 앱 카드

| # | 앱 | 설명 | 링크 |
|---|----|------|------|
| 01 | 🏆 CPA 풀이 v1.4.0 | 오답 부검 노트 | https://gukiya123-ship-it.github.io/cpa-study/ |
| 02 | ⚡ 감사 실행기 | GPT-6.3 Astra 높음 제작 | `./audit-runner/` |
| 03 | 📒 중급회계 마스터 | 49장 · CB/감가 계산기 | `./ifrs/` |
| 04 | 📊 재무관리 마스터 | 63장 · 채권/옵션/MM 계산기 · 70제 | `./fm/` |
| 05 | 📘 회계감사·원가 마스터 | 102장 · OX 102 | https://gukiya123-ship-it.github.io/cpa-audit-cost-master/ |
| 06 | 🎧 회계감사 2인 팟캐스트 | 5편 · 잠금화면 재생 | https://gukiya123-ship-it.github.io/cpa-audit-podcast/ |
| 07 | 📈 FDA 2급 트레이너 | 57장 · 114문제 · 계산기 6종 (`1/14 접수 · 1/23 시험!`) | `./fda/` |
| 08 | 🎤 OPIc IH · Big 4 면접 | 36+30문항 · 타이머/녹음 | `./career/` |
| 09 | 🎮 신입 회계사 첫 출근 게임 | 10턴 실무 시뮬레이션 | `./audit-sim/` |
| 10 | 🔥 AI 4대장 토론 아레나 | 17발언 · 23팩폭 | `./arena/` |

## 기능

- **D-day 배지**: `CPA 2차 (2027-06-26)` · `FDA 13회 접수 (2027-01-14)` · `FDA 13회 시험 (2027-01-23)`을 KST 기준으로 실시간 계산(하드코딩 없음)
- **다크 기본 / 라이트 토글**: 선택은 `localStorage`에 저장, 첫 페인트 전에 적용
- **PWA**: `manifest.webmanifest` + 아이콘 + `sw.js` 오프라인 캐시, 홈 화면 바로가기 3개
- **서비스 워커 안전 규칙**:
  - `activate`에서 자기 접두사(`minkkung-2027-`) 캐시만 정리 — `fm-` · `ifrs-` · `fda-` · `opic-trainer-` 캐시는 보존
  - `/audit-runner/` · `/arena/` · `/fm/` · `/ifrs/` · `/career/` · `/fda/` · `/audit-sim/` 요청은 가로채지 않고 통과

## 구조

```
index.html             런처 화면 (D-day 3개 · 앱 카드 10개)
styles.css             다크 기본 · 라이트 테마 · 모바일/태블릿/데스크톱 레이아웃
app.js                 D-day 실시간 계산 · 테마 토글 · SW 등록
manifest.webmanifest   PWA 매니페스트 (상대경로 id/scope/start_url)
sw.js                  서비스 워커 (minkkung-2027- 캐시만 관리, 하위 앱 경로 패스스루)
icons/                 앱 아이콘 (192/512/maskable/apple-touch/favicon)
scripts/make_icons.py  아이콘 생성 스크립트
audit-runner/ arena/ fm/ ifrs/ career/ fda/ audit-sim/   하위 앱 (각자 디렉터리)
```

## 로컬 실행

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

개인정보·토큰 없이 정적 파일만으로 동작하며, 외부 스크립트나 외부 폰트를 불러오지 않는다.

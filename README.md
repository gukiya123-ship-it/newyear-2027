# 2027 민꿍 커맨드 센터

2027년 새해 선물로 만든 모바일 퍼스트 PWA. 합격 카운트다운, 오늘의 루틴, 자동화 군단 쇼케이스, 1분 플래시카드, 새해 다짐 체크를 한 화면에 담았어.

## 라이브

- https://gukiya123-ship-it.github.io/newyear-2027/

## 기능

- **D-Day**: CPA 2차(`2027-06-26`)와 원서접수(`2027-05-06`)까지 남은 날을 한국 시간(KST) 기준으로 자동 계산
- **오늘 Day 1 루틴**: 원가·관리 150분 진행률(+15/+30분)과 23:30 취침 진행률·체크
- **자동화 군단**: `올`(A11yMCP · 4.22×), `드`(DroidPod · 4.60×), `톡`(TalkBridge · 2.06 MB), `crosswalk`(AI 허브) 카드와 라이브 앱 바로가기
- **1분 플래시카드**: 기회비용 · 회피가능 고정원가 · 제약자원 공헌이익 3장 뒤집기
- **오늘의 한마디 & 약속 3개**: 체크 상태를 `localStorage`에 오늘 하루 동안 저장
- **PWA**: 상대경로 `manifest.webmanifest` + 아이콘 + `sw.js` 오프라인 캐시, 홈 화면 추가 지원
- **폭죽**: Canvas 컨페티(첫 방문 시 잔잔하게 1회, 버튼을 누르면 풀 폭죽)

## 구조

```
index.html             앱 화면
styles.css             파스텔 테마 · 모바일 레이아웃
app.js                 D-Day · 루틴 · 카드 · 체크 · 컨페티 · PWA 등록
manifest.webmanifest   PWA 매니페스트 (id/scope/start_url 상대경로)
sw.js                  서비스 워커 (앱 셸 캐시 · 오프라인 폴백)
icons/                 앱 아이콘 (192/512/maskable/apple-touch/favicon)
scripts/make_icons.py  아이콘 생성 스크립트
```

## 로컬 실행

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

개인정보·토큰 없이 정적 파일만으로 동작하며, 외부 스크립트나 외부 폰트를 불러오지 않는다.

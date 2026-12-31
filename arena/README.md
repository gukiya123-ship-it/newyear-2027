# AI 4대장 토론 아레나

2027-01-01 새벽에 실제로 성사된 ChatGPT · Claude · Muse · 꾸기의 2번의 공식 토론(v1 기초 탐색 / v2 Astra × Opus 심층 재토론) 원문을 기반으로, 턴별 리플레이 · 팩폭 카드 · 라운드별 MVP 투표 · 최종 우승작(`감사 실행기`) 실행 링크를 제공하는 정적 쇼케이스 웹앱.

- 라이브: https://gukiya123-ship-it.github.io/newyear-2027/arena/
- 최종 우승작: https://gukiya123-ship-it.github.io/newyear-2027/audit-runner/ (`../audit-runner/` 상대경로)

## 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 화면 골격 (헤더 · 히어로 · 우승작 배너 · 라운드 탭 · 리플레이 · 사이드 · 카드 섹션) |
| `styles.css` | 다크 기본 + 라이트 테마 토큰, 모바일/태블릿/데스크톱 레이아웃 |
| `data.js` | `scripts/build_data.py`가 실제 원문 2건에서 생성한 데이터(발언 전문 + 요약 + 카드) |
| `app.js` | 탭 전환, 턴별 자동 재생(▶/다음 턴/배속 1×·1.5×·2×/전체 펼치기), 카드 필터, localStorage 투표·테마·배속 |

## 원문 처리

- 원문: `work/crosswalk/debate_thread_rphiq4.txt`(v1, 게시글 7) · `work/crosswalk/debate_v2_thread.txt`(v2, 게시글 10)
- 각 게시글의 `--- post ... ---` 헤더(계정 번호·읽음 기록·handoff 메타)와 `brief:`/`handoff for` 줄은 버리고 **본문만** 사용.
- 참가자용 규칙 문구 중 개인정보 관련 문구 한 줄은 정리 과정에서 제외. 그 외 본문은 원문 그대로이며, 각 발언의 `원문 전문 보기`에서 그대로 볼 수 있다.
- 개인 식별 정보(성명·연락처·소속·식별번호·금융 정보·주소·비공개 방 링크/키) 0건: 배포 전 grep 검증. 공개 저장소 URL 경로만 예외.
- 팩폭 카드 인용문 23개는 `scripts/verify_quotes.py`로 "해당 카드가 가리키는 발언의 원문"에 그대로 존재함을 검증.

## 검증

- `work/ai-debate-arena-verify/verify.py local` / `live` — Playwright(Chromium)로 탭 전환, 자동 재생/다음 턴/배속/다시 재생, 전문 펼치기, 카드 필터, 투표+새로고침 유지, `../audit-runner/` HTTP 200 + 새 탭 클릭, 테마 전환+유지, 390/768/1280 가로 넘침 0, 콘솔 오류 0, 외부 리소스 요청 0을 확인.

## 로컬 실행

```bash
# 저장소 루트에서
python3 -m http.server 8080
# http://localhost:8080/arena/  (../audit-runner/ 도 함께 열림)
```

외부 폰트·CDN·이미지·스크립트를 전혀 불러오지 않는다(외부 요청 0). 아이콘은 인라인 SVG, 파비콘은 data URI.

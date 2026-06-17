# 야방캣 (Yabang Cat) — Design Spec

**날짜**: 2026-06-17
**버전**: 0.1 (MVP)
**플랫폼**: 웹 (PWA 대비), 추후 Capacitor로 모바일 앱 포팅

## 개요

고양이 4컷의 상태 변화를 보고 클릭 타이밍을 맞춰 점수를 쌓는 캐주얼 클릭 게임. 위험 상태에서 클릭하면 게임 오버. 광고 수익 기반의 단순 웹 서비스로 출시하고, 반응을 보고 모바일 앱 / 백엔드 랭킹으로 확장한다.

## 게임 룰

### 4개 상태 (placeholder SVG로 시작, 추후 실제 사진 교체)

| # | 이미지 | 동작 |
|---|---|---|
| 1 | 엉덩이 (back view) | 기본 상태. 엉덩이 hit-zone 클릭 시 +1점. 영역 밖 클릭은 무시 |
| 2 | 노려봄 (glare back) | 1.2초 동안 노출. 이 상태에서 클릭하면 → 사진 3 |
| 3 | 물기 (bite) | 사진 2 상태에서 클릭 시 등장. `scale(1.6)` 확대 0.3s 후 게임 오버 |
| 4 | 행복 (happy) | 자동 보너스 +10점 피버. 1초 노출 후 사진 1 복귀 |

### 상태 전환

- 게임 시작 시 사진 1로 시작.
- 매 1.5~3초마다 (`nextTick`) 다음 이벤트 발생:
  - 70% → 사진 1 유지 (점수 누적 계속 가능)
  - 20% → 사진 2 (위협) 1.2초 노출
  - 10% → 사진 4 (피버) 1초 노출, 자동 +10점
- 사진 2 노출 중에는 클릭 = 게임 오버 트리거. 클릭 없이 1.2초 지나면 사진 1로 복귀 (안전).
- **난이도 상승**: 점수 ≥30/60/100 도달 시 `nextTick` 주기를 각 -300ms씩 단축 (하한 700ms).

### 엉덩이 Hit-Zone

이미지 위에 절대 위치 `<div>` 오버레이로 hit-zone을 정의. 좌표는 이미지 기준 비율 (% 단위, 반응형):
- `left: 20%, top: 45%, width: 60%, height: 45%` (이미지 하단 중앙부)
- hit-zone 안 클릭 → 점수 +1 + 가벼운 펄스 애니메이션 (`scale 1 → 1.2 → 1`, 0.15s)
- hit-zone 밖 클릭 → 무시 (사진 1일 때)

## 화면 구조

### 1. 시작 화면 (`#start-screen`)
- 타이틀: "야방캣 🐈"
- 입력: `<input>` 이름 (최대 12자, 빈 값 불가)
- 버튼: "게임 시작"
- 하단: "🏆 랭킹 보기" 버튼 (랭킹 모달)

### 2. 게임 화면 (`#game-screen`)
- 상단 HUD: 현재 점수, 플레이어 이름, 일시정지 버튼 (선택)
- 중앙 캔버스: 480px × 480px (모바일은 화면 폭 기준 정사각)
- 사진 이미지 + hit-zone 오버레이
- 피버 발동 시 "+10 FEVER!" 토스트 1초

### 3. 게임 오버 패널 (`#gameover-screen`)
- "🦷 물렸다!" 헤더
- 최종 점수 표시
- 랭킹 신기록이면 "🎉 신기록!" 강조
- 버튼: "다시하기" / "랭킹 보기" / "시작 화면으로"

### 4. 랭킹 모달 (`#ranking-modal`)
- 상위 10명: `1. 이름  점수  날짜`
- 비어있으면 "아직 기록이 없습니다"
- 닫기 버튼

## 데이터 구조

### localStorage

```js
// 현재 프로필
localStorage["yabang_cat_player"] = JSON.stringify({ name: "홍길동" });

// 랭킹 (정렬된 배열, 최대 10개 유지)
localStorage["yabang_cat_ranking"] = JSON.stringify([
  { name: "홍길동", score: 42, date: "2026-06-17" },
  ...
]);
```

### 게임 상태 (메모리)

```js
const state = {
  screen: "start" | "game" | "gameover",
  playerName: string,
  score: number,
  currentImage: 1 | 2 | 3 | 4,
  threatActive: boolean,   // 사진 2 노출 중 클릭 가능 여부
  tickTimer: number | null,
  difficultyLevel: 0 | 1 | 2 | 3,
};
```

## 파일 구조

```
yabang-cat/
├── index.html         (3개 screen + 모달 마크업)
├── styles.css         (레이아웃, 애니메이션)
├── game.js            (상태 머신, 이벤트 핸들러, localStorage)
├── manifest.webmanifest   (PWA 메타)
├── assets/img/
│   ├── butt.svg
│   ├── glare.svg
│   ├── bite.svg
│   └── happy.svg
├── README.md
└── docs/
    ├── superpowers/specs/2026-06-17-yabang-cat-design.md  ← 이 문서
    └── PLAN.md       (출시/수익화/앱 포팅 로드맵)
```

## 모듈 분리 (game.js 내부 함수 단위)

- **State**: 단일 객체 + `setState(patch)` 리듀서
- **Screen 전환**: `showScreen("start"|"game"|"gameover")` — DOM 클래스 토글
- **Game Loop**: `scheduleNextTick()` — 현재 난이도 기반 setTimeout
- **Hit detection**: hit-zone `<div>`의 클릭 핸들러
- **Ranking**: `loadRanking()`, `saveScore(name, score)` — 정렬 + 슬라이스 10

각 함수는 단일 책임, side-effect는 명시적으로 (DOM 갱신 또는 localStorage 쓰기).

## 입력 처리

- 모든 클릭은 `pointerdown` 이벤트 사용 (마우스 + 터치 통합)
- 사진 2/3 노출 중에는 hit-zone뿐 아니라 이미지 전체가 위협 영역 — 어디든 클릭하면 게임 오버

## 반응형 / 모바일

- viewport meta: `width=device-width, initial-scale=1`
- 게임 캔버스: `min(480px, 90vw)`로 정사각 유지
- 폰트/버튼: rem 단위, 모바일 터치 타겟 ≥44px
- PWA manifest 추가 → 추후 Capacitor 포팅 시 그대로 wrap 가능

## 에러 / 엣지 케이스

- 이름 빈 값 → 시작 버튼 비활성화
- localStorage 비활성 (사파리 시크릿 등) → 인메모리 fallback, 경고 토스트
- 사진 2 → 사진 1 전환 직전 클릭 race condition → `threatActive` flag로 가드

## 테스트 (수동)

- [ ] 이름 입력 → 게임 시작 동작
- [ ] 사진 1 hit-zone 클릭 = 점수 +1
- [ ] 사진 1 hit-zone 밖 클릭 = 무시
- [ ] 사진 2 노출 중 클릭 = 사진 3 확대 + 게임 오버
- [ ] 사진 2 클릭 없이 지나가면 안전
- [ ] 사진 4 자동 등장 시 +10 피버
- [ ] 점수 30/60/100에서 난이도 상승 체감
- [ ] 게임 오버 → 다시하기 → 점수 초기화 후 재시작
- [ ] 랭킹 상위 10명 정렬 / 신기록 표시
- [ ] 모바일 폭(375px) 레이아웃 깨짐 없음
- [ ] 터치 입력 동작

## 비고 (out of scope, 추후 PLAN.md 참고)

- 실제 고양이 사진 (placeholder SVG로 시작)
- AdSense 광고 배치
- 백엔드 (Firebase) 글로벌 랭킹
- Capacitor 모바일 앱 빌드
- 사운드 효과 / BGM

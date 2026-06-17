# 야방캣 (Yabang Cat) 🐈

고양이 엉덩이를 톡톡 누르며 점수를 쌓는 캐주얼 클릭 게임.

- 사진 1 (엉덩이): 엉덩이 영역 클릭 = **+1점**
- 사진 2 (노려봄): 클릭 금지! — 클릭하면 게임 오버
- 사진 3 (물기): 게임 오버 컷씬 (자동)
- 사진 4 (행복): 자동 **+10점 피버 보너스**

## 실행 방법

빌드 도구 없이 정적 파일이라 그냥 열면 됩니다.

### 방법 1 — 파일 직접 열기 (가장 빠름)

`index.html`을 더블클릭하거나 브라우저로 드래그하세요.

### 방법 2 — 로컬 서버 (권장, PWA manifest 정상 인식)

```powershell
# Python 3
python -m http.server 8000

# 또는 Node
npx serve .
```

브라우저에서 `http://localhost:8000` 접속.

## 파일 구조

```
yabang-cat/
├── index.html             메인 페이지
├── styles.css             스타일
├── game.js                게임 로직 (vanilla JS)
├── manifest.webmanifest   PWA 메타
├── assets/img/            placeholder SVG 4종
└── docs/
    ├── superpowers/specs/   설계 문서
    └── PLAN.md              출시/수익화/앱 변환 로드맵
```

## 임시 이미지 교체

`assets/img/` 폴더의 4개 SVG 파일을 실제 고양이 사진으로 교체하면 됩니다.

| 파일 | 역할 | 권장 사이즈 |
|---|---|---|
| `butt.svg`  | 뒷모습 엉덩이 (기본) | 1:1, 480×480+ |
| `glare.svg` | 뒤돌아 노려봄 | 1:1, 480×480+ |
| `bite.svg`  | 입 벌린 정면 (확대됨) | 1:1, 480×480+ |
| `happy.svg` | 기분 좋은 얼굴 | 1:1, 480×480+ |

JPG/PNG로 교체할 경우 `game.js`의 `IMG` 객체에서 확장자만 바꿔주세요.

엉덩이 hit-zone 위치는 `styles.css`의 `.hitzone` 선택자 (기본: `left 20% / top 45% / width 60% / height 45%`)에서 조정하세요.

## 데이터 (localStorage)

- `yabang_cat_player`: `{ name }`
- `yabang_cat_ranking`: `[{ name, score, date }, ...]` 상위 10명

브라우저 개발자 도구에서 초기화 가능:
```js
localStorage.removeItem("yabang_cat_player");
localStorage.removeItem("yabang_cat_ranking");
```

## 로드맵

→ `docs/PLAN.md` 참고 (광고/배포/백엔드 랭킹/모바일 앱 변환)

## 설계 문서

→ `docs/superpowers/specs/2026-06-17-yabang-cat-design.md`

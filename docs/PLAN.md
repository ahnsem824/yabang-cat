# 야방캣 출시 & 확장 PLAN

작성일: 2026-06-17

웹 MVP → 광고 수익 시작 → 사용자 반응 보고 백엔드/모바일로 확장하는 단계별 로드맵.

---

## 단계 0 — MVP 완성 (지금 ✅)

- [x] Vanilla HTML/CSS/JS 게임 구현
- [x] 4컷 placeholder SVG
- [x] localStorage 로컬 랭킹
- [x] 모바일 반응형, PWA manifest
- [ ] 실제 고양이 사진 4컷 준비 (각 컷 권장 1:1, 480px+)
- [ ] 파비콘, OG 이미지 (SNS 공유용)

**예상 소요**: 1~2일

---

## 단계 1 — 배포 & 도메인

### 호스팅 (무료 시작 가능)

| 옵션 | 장점 | 단점 |
|---|---|---|
| **Netlify** (추천) | drag-drop 배포, 자동 HTTPS, custom domain 무료 | bandwidth 100GB/월 |
| **Vercel** | 빠른 CDN, GitHub 연동 | 상업 사용 시 Pro 필요 |
| **Cloudflare Pages** | 무제한 bandwidth | 빌드 횟수 제한 |
| **GitHub Pages** | 완전 무료 | custom domain HTTPS 설정 번거로움 |

### 도메인

- `.com` / `.io` / `.app` 추천 — 연 $10~30
- 예시: `yabangcat.com`, `yabang.cat`, `cat-butt-clicker.com`
- 가비아 / Namecheap / Cloudflare Registrar (Cloudflare가 마진 0 = 가장 쌈)

### 작업 항목

- [ ] GitHub 저장소 생성 (private)
- [ ] Netlify 연결 → 자동 배포
- [ ] 도메인 구입 + DNS 연결
- [ ] HTTPS 확인
- [ ] Google Search Console / 사이트맵 등록

**예상 소요**: 1일 + 도메인 전파 24시간

---

## 단계 2 — 수익화 (광고)

### Google AdSense

가장 표준적인 선택. 게임 페이지 1개라도 승인 가능 (단, 콘텐츠/트래픽 심사).

**광고 배치 안**:

1. **하단 고정 배너** (320×50, 모바일)
   - 게임 화면 하단에 sticky
   - 게임 클릭과 겹치지 않게 충분한 여백
2. **게임 오버 패널 위 사각 배너** (300×250)
   - 자연스러운 break point
3. **(선택) 시작 화면 배너**

### 대안 / 보완

- **AdSense 거절 시**: Ezoic, Media.net, 카카오 애드핏 (한국)
- **앱 광고 (추후)**: AdMob (Google Play 출시 시)

### 작업 항목

- [ ] AdSense 신청 (도메인 1주일 이상 운영 권장)
- [ ] `ads.txt` 파일 추가
- [ ] 광고 슬롯 코드 삽입
- [ ] 광고 차단 안내 (선택)
- [ ] 개인정보처리방침 / 쿠키 동의 페이지 (GDPR/한국 PIPA 대비)

**예상 소요**: 신청 1~2주 (심사), 작업 1일

### 수익 예상 (참고용)

- 캐주얼 게임 RPM(천뷰당 수익) 한국: $0.5~$2
- DAU 100명 × 5분 평균 × 광고 노출 3회 → 월 $5~20 수준 시작
- 바이럴 시 DAU 1000+ → 월 $100~ 도달 가능

---

## 단계 3 — 분석 & 개선

### 도구

- **Google Analytics 4** — 무료, 표준
- **Microsoft Clarity** — 무료, 히트맵/세션 리플레이
- **Plausible** (유료) — 가벼움, GDPR 친화

### 트래킹 이벤트

| 이벤트 | 의미 |
|---|---|
| `game_start` | 이름 입력 후 시작 |
| `game_over` | 점수 + 게임 시간 |
| `fever_trigger` | 피버 발동 횟수 |
| `retry` | 다시하기 클릭 |
| `view_ranking` | 랭킹 모달 열기 |
| `share` (추후) | 점수 공유 |

### A/B 테스트 후보

- 위협 등장 확률 (20% vs 25%)
- 피버 보너스 점수 (10점 vs 15점)
- 게임 오버 광고 위치

---

## 단계 4 — 백엔드 (글로벌 랭킹)

localStorage → 서버 랭킹 마이그레이션.

### 옵션 비교

| 백엔드 | 장점 | 비용 |
|---|---|---|
| **Firebase Firestore** (추천) | 무료 티어 넉넉, 실시간, 인증 통합 | 1GB 저장 + 50K 읽기/일 무료 |
| **Supabase** | Postgres, row-level security | 비슷한 무료 티어 |
| **Cloudflare D1 + Workers** | edge, 빠름 | KV/D1 무료 큼 |

### 데이터 모델 (Firestore)

```
/rankings/{auto-id}
  name: string
  score: number
  date: timestamp
  region: string (optional)
```

### 마이그레이션 흐름

1. 게임 오버 시 → localStorage + Firestore 양쪽 저장
2. 랭킹 모달 → Firestore top 100 + 내 베스트 점수 표시
3. 봇/조작 방지: 점수 검증 (시간 대비 비현실적 점수 차단), reCAPTCHA

### 인증

- 익명 인증 (Firebase Anonymous Auth) — 디바이스별 고유 ID
- 추후 닉네임 중복 방지 / 신고 기능 위해 필요

### 작업 항목

- [ ] Firebase 프로젝트 생성
- [ ] Firestore 보안 규칙 (write rate-limit)
- [ ] 클라이언트 SDK 통합
- [ ] 점수 검증 Cloud Function
- [ ] 부적절 닉네임 필터 (추후)

**예상 소요**: 3~5일

---

## 단계 5 — 모바일 앱 변환

### 옵션

#### A. Capacitor (추천)

기존 웹 코드를 그대로 wrap. Vanilla JS → 완벽 호환.

**장점**:
- 코드 베이스 1개 유지
- 웹 업데이트 → 앱 OTA 가능
- Android + iOS 동시

**작업**:
1. `npm init` → Capacitor 추가
2. `npx cap init` / `add android` / `add ios`
3. 네이티브 기능 추가 (AdMob, 진동, 사운드, 햅틱)
4. 스토어 출시 (Google Play $25 / Apple $99/년)

#### B. PWA만으로 충분?

iOS Safari "홈 화면에 추가" → 자체 가능. Android는 Chrome이 자동 안내.
스토어 노출 없이 url 공유로 충분하다면 PWA만 운영도 OK.

#### C. React Native 전환

코드 다시 짜야 함. 정말 네이티브 성능/UX가 필요할 때만.

### 모바일 전용 기능 (Capacitor 기준)

- [ ] **AdMob** 통합 (배너 + 전면 + 보상형)
- [ ] **햅틱 피드백** (`@capacitor/haptics`) — 클릭/물림 시 진동
- [ ] **사운드** (`@capacitor/native-audio`) — BGM, 효과음
- [ ] **공유** (`@capacitor/share`) — 점수 자랑하기
- [ ] **푸시 알림** (선택) — 일일 출석/이벤트
- [ ] **앱 아이콘 / 스플래시 / 스토어 스크린샷**

### 스토어 출시 체크리스트

**Google Play**:
- [ ] 개인정보처리방침 URL
- [ ] 콘텐츠 등급 신문지
- [ ] 스크린샷 (최소 2장, 16:9 + 9:16)
- [ ] 아이콘 512×512
- [ ] 피처 그래픽 1024×500
- [ ] 패키지 키 생성 + 서명

**Apple App Store**:
- [ ] Developer 계정 ($99/년)
- [ ] App Store Connect 정보
- [ ] 스크린샷 (iPhone 6.7" 필수)
- [ ] 리뷰 가이드라인 통과 (게임은 비교적 무난)

**예상 소요**: Capacitor 통합 3~5일, 스토어 심사 1~2주

---

## 단계 6 — 라이브 운영 & 콘텐츠 확장

- **계절 이벤트**: 핼러윈 고양이 스킨, 크리스마스 모자
- **신규 모드**: 사진 추가 (졸린 고양이 = 슬로우 모드, 박스 안 고양이 = 안전지대)
- **소셜**: 친구 점수 비교, 길드/팀
- **NFT/굿즈**: (선호 시) 인기 시 캐릭터 굿즈

---

## 비용 추산 (1년차)

| 항목 | 비용 |
|---|---|
| 도메인 | $12/년 |
| 호스팅 (Netlify Free) | $0 |
| Firebase Free tier | $0 (DAU 1만 이내) |
| Google Play 등록 | $25 일회성 |
| Apple Developer | $99/년 |
| 광고 신청 | $0 |
| **합계 (Android만)** | **~$37/년** |
| **합계 (iOS 포함)** | **~$136/년** |

광고 수익 손익분기점: DAU 200~500 추정.

---

## 우선순위 요약

1. 🟢 **MVP 완료** ← 지금 여기
2. 🟢 **이미지 교체** → 출시 가능 상태
3. 🟢 **Netlify 배포** + 도메인
4. 🟡 AdSense 신청 (도메인 운영 1~2주 후)
5. 🟡 GA4 + Clarity 분석 도구
6. 🟠 사용자 반응 보고 → Firebase 랭킹
7. 🟠 Capacitor로 Android 앱
8. 🔴 iOS 앱 (수익 확인 후)

# 🚂 宗谷ラッセル 2026-27 스포팅 뷰어 (`Soya Russell Spotting Map`)

![Version](https://img.shields.io/badge/version-v3.1-0284c7?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-Installable-10b981?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Supabase%20Cloud-3ecf8e?style=flat-square)
![Map](https://img.shields.io/badge/Map-Leaflet%20%2B%20GSI%20%2B%20CARTO-38bdf8?style=flat-square)
![Languages](https://img.shields.io/badge/i18n-KO%20%7C%20EN%20%7C%20JA%20%7C%20ZH--CN%20%7C%20ZH--TW-6366f1?style=flat-square)

홋카이도 소야본선 러셀열차(**DE15**) 촬영 계획을 위한 **1:50,000 지형도 · 확정 스지(시각표) · NOAA 태양광선 · 실시간 클라우드 공유 웹앱(PWA)**입니다.

> **Live Web App (GitHub Pages):** `https://le2eseojun.github.io/soya_russell_spotting_map_v1/`  
> *(검색엔진 색인 차단 및 접속 비밀번호 잠금이 적용되어 있습니다.)*

---

## 주요 기능 (`v3.1` 기준)

### 1. 실제 선로 곡선 & 2026-27 확정 3일 스지
* **실제 OSM 철길 곡선 내장:** 아사히카와(旭川) ~ 미나미왓카나이(南稚内) 256.53 km 구간을 1,505개 정점의 경량 델타 포맷으로 내장해 실제 곡선 위에서 열차 주행 시뮬레이션 수행
* **확정 4개 운행 패턴 지원:** 1일차 하행 남선(`回350·雪351`), 2일차 상행 북선(`雪372·雪362`), 심야 북선(`雪361·雪371`), 새벽 남선(`雪352·回353`)
* **1:50,000 / 1:30,000 정밀 축척 엔진:** 일본 국토지리원(GSI 표준·담색·항공사진·표고도) 및 CARTO Voyager 타일 지원, 축척 고정(Auto-Lock)

### 2. 천문·현장 촬영 유틸리티
* **NOAA 실시간 광량 & Sun Position 컴퍼스:** 운전기일 캘린더 기반 날짜별 태양 고도·방위각·일출/일몰 재계산, 인접 선로 접선 방위 대비 **순광·사광·측면광·반역광·역광 자동 판정**
* **35mm FF 렌즈 화각(FOV) 시뮬레이터:** 24mm ~ 400mm 부채꼴 화각·프레임 가로폭·렌즈 조준축 대비 태양 상대각(플레어 경고) 표시
* **눈길 도보·표고 자:** 직선거리·방위각, 일반(4.5 km/h) vs 눈길(3.2 km/h) 도보 시간, 일본 GSI DEM API 연동 표고차·부감각 계산
* **실시간 JST D-Timer & 현장체크 런처:** 다음 통과/정차 출발까지 초 단위 카운트다운, 역별 대중교통·난방 대합실 정보, JR 홋카이도 운행정보·아메다스 적설·국토교통성 도로 카메라·기타노미치 나비·역별 시각표 바로가기
* **오프라인 포켓 스지 & 캘린더 내보내기:** A4 인쇄/PDF, 스마트폰 잠금화면용 PNG(`1080×1920`), 30분 전 알림 포함 `.ics` 캘린더 파일 생성

### 3. Supabase 클라우드 DB & 보안
* **실시간 동기화:** 메모·압축 사진(`soya-photos` 버킷)·커스텀 지도 핀을 Supabase DB/Storage에 실시간 저장 (오프라인 시 로컬 캐시 폴백)
* **다층 보안 구조:** `noindex` + `robots.txt`, Salt+SHA-256 접속 잠금(5회 실패 시 30초 쿨다운, 인증 전 지연 로딩), 엄격한 `Content-Security-Policy` 및 `<script>` SHA-256/SRI 검증
* **서버 기반 권한 분리:** 일반 작성자 삭제는 Postgres RPC(`delete_memo_with_pass` / `delete_pin_with_pass`)로 서버 검증, 게시물 통합 관리·이관은 **Supabase Auth 서버 인증 관리자 센터** 전용

### 4. 모바일 앱 UI & 설치형 PWA
* **모바일 전용 앱 셸(`≤ 960px`):** 1줄 슬림 헤더(48px), 하단 4탭 고정 내비게이션(`지도` · `스지` · `작례·메모` · `더보기`), 바텀 시트, 우측 퀵 FAB(`🧭 GPS` · `☀️ 광선` · `📍 핀`), 인앱 브라우저 외부 전환 배너
* **PWA 오프라인 설치:** `manifest.webmanifest` + Service Worker(`sw.js`)를 통해 앱 셸 및 최근 지도 타일(최대 180장) 캐시, 홈 화면 전체화면 설치 지원

---

## 저장소 파일 구조

```text
soya_russell_spotting_map_v1/
├── index.html              # 메인 웹앱 (v3.1, 단일 번들 HTML)
├── manifest.webmanifest    # PWA 앱 매니페스트 (standalone 모드)
├── sw.js                   # Service Worker (앱 셸 & 지도 타일 오프라인 캐시)
├── icon-192.png            # PWA 아이콘 (192×192, DE15 테마)
├── icon-512.png            # PWA 아이콘 (512×512, maskable)
├── apple-touch-icon.png    # iOS / iPadOS 홈 화면 아이콘 (180×180)
├── robots.txt              # 검색엔진 크롤러 차단
├── README.md               # 프로젝트 소개 및 사용 안내
└── CHANGELOG.md            # 버전별 전체 발전 이력 (v1 ~ v3.1)
```

---

## 스마트폰 / 태블릿 앱(PWA) 설치 방법

* **Android (Chrome):** 접속 후 하단 **`⋯ 더보기 → 📲 홈 화면 앱 설치`** 또는 브라우저 우측 상단 `⋮` → **`앱 설치`**
* **iOS / iPadOS (Safari):** 접속 후 **`공유(↑)`** → **`홈 화면에 추가`**
* **인스타그램 / 카카오톡 인앱 브라우저:** 상단 안내 배너의 **`외부로 열기`**를 눌러 Chrome/Safari에서 열어 설치

---

## 향후 로드맵 (`v4.x`)

1. **모듈 아키텍처 전환:** 단일 HTML 구조를 Vite 기반 모듈 프로젝트로 분리하여 공통 스포팅 엔진과 노선 데이터 팩 분리
2. **한국 철도 통합 스포팅 플랫폼 확장:**
   * **간선철도:** 화물·갑종회송·임시열차 커스텀 스지 공유 및 대피/교행 하이라이트
   * **고속철도:** 개활지·교량·방음벽 구간 시각화 및 고속 셔터 순광 시간 필터
   * **도시철도:** 지상·고가 구간 하이라이트 및 실시간 열차 위치 API 연동

---

## 데이터 출처 및 면책

* **지도 및 지형 데이터:** 국토지리원(GSI Japan), CARTO(`© OpenStreetMap contributors`), OpenStreetMap 철도 형상(ODbL)
* 본 프로젝트는 개인이 비영리 목적으로 제작한 참고용 촬영 계획 도구이며, JR 홋카이도 및 관련 기관과 공식 제휴 관계가 없습니다.
* 상세 버전별 변경 내역은 [`CHANGELOG.md`](./CHANGELOG.md)를 참고하세요.

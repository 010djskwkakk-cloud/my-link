# 링크트리 클론 서비스 "마이링크 (MyLink)" PRD (Product Requirement Document)

---

## 1. 제품 개요 (Product Overview)

### 1.1 서비스 비전 & 목표
- **비전**: 크리에이터, 인플루언서, 개인 브랜드가 자신의 모든 온라인 채널과 콘텐츠를 단 하나의 아름답고 직관적인 링크로 연결하고 확장할 수 있는 차세대 멀티링크 플랫폼.
- **목표**: 
  1. 별도의 서버/DB 구축 없이 브라우저 **로컬 스토리지(LocalStorage)** 기반으로 1분 이내에 자신만의 프로필 페이지(`mylink.com/username`) 생성 및 관리.
  2. 실시간 라이브 프리뷰를 통한 직관적인 테마 및 링크 블록 편집 경험 제공.
  3. 로컬 스토리지 내 방문 및 클릭 로그 저장을 통한 통계 시각화 제공.

### 1.2 핵심 타겟 사용자 (Target Audience)
- **주요 타겟**: SNS(인스타그램, 유튜브, 틱톡, X 등) 기반 개인 크리에이터, 인플루언서, 아티스트.
- **서브 타겟**: 서버 없이 빠르고 간편하게 시연/사용하고자 하는 개인 사용자 및 포트폴리오 제작자.

---

## 2. 사용자 페르소나 및 세부 사용자 시나리오 (User Personas & Scenarios)

### 2.1 페르소나: SNS 크리에이터 (김크리에이터, 26세)
- **니즈**: 서버 가입이나 번거로운 DB 구성 없이, 웹 브라우저에서 바로 자신만의 링크 모음 페이지를 커스텀하고 관리하고 싶음.
- **주요 행동**: 
  - 모바일/데스크톱 브라우저에서 계정을 생성(로컬 스토리지 저장) 후 링크 및 동영상(유튜브 Embed) 등록.
  - 브랜드 색상에 맞춰 프로필 테마와 버튼 스타일을 커스텀.
  - 대시보드에서 누적 클릭 수 및 통계를 확인하고 프로필 URL 공유.

### 2.2 상세 사용자 시나리오 (Detailed User Scenarios)

#### 1) 방문자 관점 시나리오 (다른 사람의 마이링크 페이지 방문)
- **Step 1 (페이지 접근)**: 사용자는 크리에이터의 SNS(인스타그램, 유튜브 등) 프로필 바이오에 등록된 마이링크 주소(`mylink.com/username`)를 확인하기 위해 외부 링크를 클릭한다.
- **Step 2 (프로필 탐색)**: 사용자는 크리에이터의 주요 브랜드 정보와 소셜 채널을 파악하기 위해 최상단의 프로필 이미지, 이름, Bio 및 소셜 아이콘 바를 확인한다.
- **Step 3 (임베드 미디어 감상)**: 사용자는 주요 영상 콘텐츠를 앱 이동 없이 즉시 시청하기 위해 마이링크 페이지 내 유튜브/비디오 임베드 블록의 재생 버튼을 클릭한다.
- **Step 4 (외부 링크 이동)**: 사용자는 크리에이터가 추천하는 스마트스토어 상품이나 타 플랫폼으로 이동하기 위해 원하는 표준 링크 버튼을 클릭한다.
- **Step 5 (프로필 공유)**: 사용자는 해당 크리에이터의 프로필 페이지를 지인에게 전달하거나 소장하기 위해 하단의 공유하기 버튼을 누르고 프로필 URL을 복사한다.

#### 2) 소유자 관점 시나리오 (자신의 마이링크 프로필 관리 & 링크 CRUD)
- **Step 1 (대시보드 접속 및 로그인)**: 사용자는 자신의 마이링크 설정 및 편집 화면에 진입하기 위해 대시보드 페이지에 접속하여 로그인(로컬 세션 유지)한다.
- **Step 2 (신규 링크 블록 추가)**: 사용자는 새로운 콘텐츠나 상품 링크를 프로필에 등록하기 위해 '새 블록 추가' 버튼을 누르고 링크 제목, URL, 서브 텍스트를 입력하여 추가한다.
- **Step 3 (링크 블록 순서 조정)**: 사용자는 가장 강조하고 싶은 콘텐츠를 프로필 상단에 노출하기 위해 편집기 내 링크 블록을 드래그 앤 드롭하여 배치 순서를 변경한다.
- **Step 4 (링크 정보 수정 및 노출 제어)**: 사용자는 기존 링크의 제목을 변경하거나 특정 링크를 일시적으로 숨기기 위해 블록 정보를 수정하고 ON/OFF 토글 스위치를 전환한다.
- **Step 5 (불필요한 링크 삭제)**: 사용자는 기간이 만료된 이벤트나 더 이상 사용하지 않는 링크를 정리하기 위해 해당 블록의 삭제 버튼을 클릭하여 완전 삭제 처리한다.
- **Step 6 (디자인 테마 변경 및 프리뷰)**: 사용자는 프로필의 전체적인 분위기를 브랜드 색상에 맞추기 위해 테마 설정 탭에서 배경색, 버튼 스타일, 폰트를 변경하고 라이브 프리뷰 화면을 통해 실시간 결과를 확인한다.

---

## 3. 핵심 기능 요구사항 (Functional Requirements)

### 3.1 회원가입 및 계정 관리 (LocalStorage Auth)
- **로컬 회원가입 & 로그인**:
  - 이메일/비밀번호 입력 시 브라우저 `localStorage`에 사용자 계정 데이터 수집 및 암호화/세션 유효성 관리.
  - 별도 서버 연동 없이 즉시 로그인/로그아웃 및 세션 지속 처리.
- **고유 핸들(Username) 생성**: 
  - 가입 시 로컬 스토리지 내 중복 검사를 거쳐 `mylink.com/username` (또는 `/username` 동적 라우트) 고유 핸들 할당.

### 3.2 관리자 대시보드 & 링크 블록 관리 (Dashboard & Block Builder)
- **실시간 라이브 프리뷰 (Live Preview)**:
  - 좌측: 링크 및 프로필 편집기 / 우측: 실제 모바일 화면 렌더링 프리뷰 (로컬 상태 실시간 반영).
- **블록 타입 지원**:
  1. **표준 웹 링크 블록**: 제목, URL, 서브 텍스트, 아이콘/섬네일 이미지 설정.
  2. **소셜 아이콘 바 블록**: 인스타그램, 유튜브, X, 깃허브, 이메일 등의 아이콘 순서 배치.
  3. **헤더 & 구분선 블록**: 카테고리 구분을 위한 텍스트 타이틀 및 구분선.
  4. **비디오 임베드 블록**: 유튜브/틱톡 URL 입력 시 프로필 내에 즉시 재생 가능한 플레이어 노출.
- **블록 제어 기능**:
  - **드래그 앤 드롭 (Drag & Drop)** 순서 변경.
  - 블록 활성화/비활성화 (ON/OFF 토글).
  - 블록 삭제 및 복사.
  - 데이터 변경 시 `localStorage` 자동 동기화(Auto-Save).

### 3.3 프로필 & 테마 커스터마이징 (Profile & Theme Customization)
- **디자인 시스템 표준**: 모든 UI 요소(버튼, 입력 폼, 다이얼로그, 카드 등)는 **shadcn/ui** 컴포넌트를 기반으로 확장 및 스타일링을 진행.
- **기본 프로필 정보**:
  - 프로필 이미지 (Data URL / Base64 형태 로컬 저장).
  - 프로필 이름 및 한 줄 소개(Bio) 입력.
  - Verified 뱃지 / 카테고리 표시 옵션.
- **디자인 테마 선택**:
  - 10종 이상의 다크/라이트/파스텔 프리셋 테마 지원.
- **세부 스타일 커스텀**:
  - **배경 설정**: 단색, 그라데이션, 커스텀 이미지 배경.
  - **버튼 스타일**: 둥근 형태(Fully Rounded), 약간 둥근 형태(Rounded), 직사각형(Square), 아웃라인(Outline), 섀도우(Shadow) 효과.
  - **폰트 커스텀**: 샌세리프, 세리프, 손글씨체, 고딕 계열 폰트 선택.

### 3.4 공개 프로필 페이지 (`/[username]`)
- **로컬 스토리지 / 데모 프로필 렌더링**:
  - URL 경로의 `username`에 해당하는 프로필 데이터를 로컬 스토리지에서 조회하여 모바일 퍼스트 반응형 레이아웃 렌더링.
- **클릭 이벤트 트래킹**:
  - 링크 클릭 시 `localStorage` 내 `analytics` 배열에 클릭 이벤트 기록 후 해당 URL로 이동.

### 3.5 통계 및 분석 (Analytics Dashboard)
- **요약 메트릭 카드**:
  - 총 방문자 수 (Total Views)
  - 총 링크 클릭 수 (Total Clicks)
  - 평균 클릭률 (CTR, Click-Through Rate)
- **기간별 추이 차트**:
  - 일별 / 주별 / 월별 방문자 및 클릭 수 선 그래프(Line Chart).
- **인기 링크 순위 목록**:
  - 가장 클릭 수가 높은 상위 5개 링크 리스트 및 각 클릭 비율 표시.

### 3.6 메인 화면 (방문자 프로필) 와이어프레임 레이아웃

```text
+-------------------------------------------------------+
|  [📱 모바일 프로필 화면 메인 와이어프레임]             |
|                                                       |
|                     ┌───────────┐                     |
|                     │  Avatar   │ [Verified ✔️]       |
|                     └───────────┘                     |
|                   김크리에이터 ✨                      |
|                @creator_official                      |
|       "일상과 신상 아이템을 기록합니다 🎬"              |
|                                                       |
|       [ 📷 Instagram ]  [ 🎬 YouTube ]  [ 🐦 X ]       |
|                                                       |
|  +-------------------------------------------------+  |
|  | 🛍️  공식 스마트스토어 구경하기             [ > ] |  |
|  +-------------------------------------------------+  |
|                                                       |
|  +-------------------------------------------------+  |
|  | 🎬 최신 유튜브 브이로그                   [LIVE]|  |
|  | +---------------------------------------------+ |  |
|  | | [ ▶️ Video Player Embed Container ]        | |  |
|  | +---------------------------------------------+ |  |
|  +-------------------------------------------------+  |
|                                                       |
|  +-------------------------------------------------+  |
|  | 📄  2026 프로필 & 포트폴리오                [ > ] |  |
|  +-------------------------------------------------+  |
|                                                       |
|  +-------------------------------------------------+  |
|  | 💬  팬 소통 오픈카톡방                      [ > ] |  |
|  +-------------------------------------------------+  |
|                                                       |
|            [ 🔗 프로필 공유하기 버튼 ]                 |
|               Powered by MyLink                       |
+-------------------------------------------------------+
```

---

## 4. 비기능 요구사항 (Non-Functional Requirements)

- **클라이언트 전용 경량성 (Zero Server Overhead)**:
  - 백엔드 서버 없이 브라우저 단독 실행 가능한 클라이언트 사이드 웹 애플리케이션.
- **데이터 백업 & 복원 (Export/Import)**:
  - 로컬 스토리지 데이터를 JSON 파일로 내보내기(Export) 및 불러오기(Import) 기능 제공.
- **성능 (Performance)**:
  - 렌더링 지연 없는 즉각적인 상태 반응 및 초고속 초기 로딩.

---

## 5. 데이터 구조 및 로컬 스토리지 스키마 (Data Schema)

### 5.1 추천 기술 스택 (Tech Stack)
- **Frontend / Framework**: Next.js 16 (App Router), TypeScript, React 19
- **State Management**: Zustand (Persist Middleware를 통한 LocalStorage 자동 동기화)
- **UI / Design System**: **shadcn/ui (Tailwind CSS v4 기반)** - 앞으로 진행되는 모든 UI 개발 및 디자인 시스템 확장의 기본 표준으로 활용
- **Styling**: Tailwind CSS v4, Lucide Icons, tw-animate-css
- **Drag-Drop**: `@hello-pangea/dnd` 또는 `dnd-kit`
- **Data Persistence**: Browser `localStorage` (Zustand `persist` 스토어)

### 5.2 LocalStorage JSON 스키마 구조

```json
// Key: "mylink_state"
{
  "currentUser": {
    "id": "usr_12345",
    "email": "user@example.com",
    "username": "creator",
    "name": "김크리에이터"
  },
  "profiles": {
    "creator": {
      "id": "prf_12345",
      "userId": "usr_12345",
      "username": "creator",
      "bio": "안녕하세요! 크리에이터 김마이입니다 ✨",
      "avatarUrl": "data:image/png;base64,...",
      "themeId": "pastel-purple",
      "style": {
        "bgType": "gradient",
        "bgValue": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        "buttonStyle": "rounded",
        "buttonColor": "#ffffff",
        "buttonTextColor": "#000000",
        "fontFamily": "sans"
      },
      "socialLinks": [
        { "platform": "instagram", "url": "https://instagram.com/myaccount", "order": 0 },
        { "platform": "youtube", "url": "https://youtube.com/@mychannel", "order": 1 }
      ],
      "linkBlocks": [
        {
          "id": "blk_1",
          "type": "link",
          "title": "🛍️ 공식 스마트스토어 구경하기",
          "url": "https://smartstore.naver.com",
          "imageUrl": "",
          "order": 0,
          "isActive": true,
          "clickCount": 42
        },
        {
          "id": "blk_2",
          "type": "youtube",
          "title": "🎬 최신 영상 보기",
          "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          "order": 1,
          "isActive": true,
          "clickCount": 18
        }
      ]
    }
  },
  "analytics": [
    {
      "id": "anl_1",
      "username": "creator",
      "type": "link_click",
      "linkBlockId": "blk_1",
      "timestamp": "2026-10-03T04:50:00.000Z"
    }
  ]
}
```

### 5.3 개발 및 시연용 표준 더미 데이터 (Standard Mock Data Specification)
서비스 초기 로드 및 테스트시 활용하는 표준 JSON 더미 데이터 구조입니다.

```json
{
  "status": "success",
  "data": {
    "id": "usr_98f4a12b-3c4d-4e5f-9a0b-1c2d3e4f5a6b",
    "username": "alex_creator",
    "name": "알렉스 | Alex Tech & Lifestyle",
    "bio": "💻 테크 리뷰어 & 라이프스타일 크리에이터 | 매주 화/목 19시 유튜브 업로드!",
    "profileImageUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    "isVerified": true,
    "category": "Technology & Content Creator",
    "theme": {
      "preset": "cyber-dark",
      "backgroundColor": "#0f172a",
      "cardBackgroundColor": "#1e293b",
      "textColor": "#f8fafc",
      "accentColor": "#6366f1",
      "buttonStyle": "rounded-lg",
      "fontFamily": "Inter, sans-serif"
    },
    "socialLinks": [
      {
        "platform": "youtube",
        "url": "https://youtube.com/@alex_tech",
        "icon": "Youtube",
        "order": 1,
        "isEnabled": true
      },
      {
        "platform": "instagram",
        "url": "https://instagram.com/alex_tech_official",
        "icon": "Instagram",
        "order": 2,
        "isEnabled": true
      },
      {
        "platform": "github",
        "url": "https://github.com/alex-dev",
        "icon": "Github",
        "order": 3,
        "isEnabled": true
      },
      {
        "platform": "twitter",
        "url": "https://x.com/alex_tech",
        "icon": "Twitter",
        "order": 4,
        "isEnabled": true
      },
      {
        "platform": "email",
        "url": "mailto:contact@alextech.io",
        "icon": "Mail",
        "order": 5,
        "isEnabled": true
      }
    ],
    "blocks": [
      {
        "id": "blk_hdr_001",
        "type": "HEADER",
        "title": "📌 최신 추천 콘텐츠 & 이벤트를 확인하세요",
        "subtitle": null,
        "url": null,
        "thumbnailUrl": null,
        "embedUrl": null,
        "order": 1,
        "isEnabled": true,
        "clickCount": 0
      },
      {
        "id": "blk_vid_001",
        "type": "VIDEO_EMBED",
        "title": "🎬 2026 최신 M3 Max 맥북 프로 한 달 사용기! 진짜 살만할까?",
        "subtitle": "YouTube 실시간 임베드 영상 시청하기",
        "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        "thumbnailUrl": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        "embedUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
        "order": 2,
        "isEnabled": true,
        "clickCount": 1420
      },
      {
        "id": "blk_lnk_001",
        "type": "LINK",
        "title": "⚡ [특가 할인] 알렉스가 사용하는 데스크셋업 템모음",
        "subtitle": "쿠폰코드 'ALEX2026' 입력 시 추가 15% 할인",
        "url": "https://example.com/desk-setup-gear",
        "thumbnailUrl": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=150&auto=format&fit=crop&q=80",
        "embedUrl": null,
        "order": 3,
        "isEnabled": true,
        "clickCount": 3840
      },
      {
        "id": "blk_hdr_002",
        "type": "HEADER",
        "title": "📂 소식지 & 커뮤니티",
        "subtitle": null,
        "url": null,
        "thumbnailUrl": null,
        "embedUrl": null,
        "order": 4,
        "isEnabled": true,
        "clickCount": 0
      },
      {
        "id": "blk_lnk_002",
        "type": "LINK",
        "title": "💌 테크 트렌드 뉴스레터 'Tech Weekly' 무료 구독",
        "subtitle": "매주 월요일 아침 8시 배달되는 IT 뉴스 요약",
        "url": "https://newsletter.alextech.io/subscribe",
        "thumbnailUrl": "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=150&auto=format&fit=crop&q=80",
        "embedUrl": null,
        "order": 5,
        "isEnabled": true,
        "clickCount": 2190
      },
      {
        "id": "blk_lnk_003",
        "type": "LINK",
        "title": "💬 개발자 & 크리에이터 공식 디스코드 서버",
        "subtitle": "함께 소통하고 정보 나누는 커뮤니티 공간",
        "url": "https://discord.gg/alex-community",
        "thumbnailUrl": "https://images.unsplash.com/photo-1614680376593-902f749f7ffc?w=150&auto=format&fit=crop&q=80",
        "embedUrl": null,
        "order": 6,
        "isEnabled": true,
        "clickCount": 1750
      }
    ],
    "analyticsSummary": {
      "totalViews": 45200,
      "totalClicks": 10180,
      "ctr": 22.52
    }
  }
}
```

---

## 6. 시연용 단계별 개발 마일스톤 (Step-by-Step Demo Roadmap)

> [!IMPORTANT]
> **시연(Demonstration) 전략에 따른 단계별 구현 진행**:  
> 복잡도를 낮추고 단계별 구성을 시연하기 위해 **Step 1 단계에서는 대시보드 및 통계 기능을 제외**하고, 로컬 스토리지 데이터를 기반으로 작동하는 **단독 공개 프로필 페이지**를 우선 구현합니다.

| 단계 | 구분 | 주요 목표 및 작업 내용 | 범위 (Scope) |
|---|---|---|---|
| **Step 1** | **[현재 단계] 로컬 스토리지 기반 프로필 페이지** | - LocalStorage / Mock 데이터 기반 프로필 정보 로드<br>- 프로필 정보 (아바타, 이름, Bio, 소셜 아이콘 바) 렌더링<br>- 링크 블록 리스트 렌더링 및 모바일 퍼스트 디자인 적용 | **대시보드 / 통계 제외** (프로필 전용 뷰어 구현) |
| **Step 2** | **프로필 & 링크 편집 대시보드** | - 가상 회원가입/로그인 세션 관리<br>- 실시간 프리뷰를 포함한 링크 CRUD 및 드래그 앤 드롭<br>- 배경/버튼/폰트 테마 커스터마이징 에디터 | 대시보드 & 에디터 UI 추가 |
| **Step 3** | **통계 및 분석 (Analytics)** | - 링크 클릭 이벤트 수집 및 LocalStorage 차트 시각화<br>- JSON 데이터 내보내기/불러오기(Export/Import) 지원 | 통계 & 데이터 관리 기능 추가 |

---

## 7. 오픈 퀘스천 및 향후 확장 아이디어
1. **서버 이관 준비 (Migration Path)**: 추후 Supabase/Firebase 등 실제 백엔드로 전환 시 LocalStorage에 저장된 데이터를 일괄 서버로 업로드하는 마이그레이션 도구 지원.
2. **QR 코드 다운로드**: 로컬 스토리지에 저장된 프로필 URL 기반으로 canvas/svg QR 코드를 즉시 생성하여 PNG로 다운로드하는 기능.

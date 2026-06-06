# Project BluePrint: 도파민 디톡스 트래커 ('도파' 키우기)

이 문서는 AI 어시스턴트가 프로젝트의 목적, 기술 스택, 아키텍처, MVP 범위 및 디자인 시스템을 정확히 이해하고 코드를 생성할 수 있도록 작성된 컨텍스트 명세서입니다. 모든 코드 생성 및 아키텍처 제안은 본 문서의 가이드를 엄격히 준수해야 합니다.

---

## 1. 프로젝트 개요 (Overview)
- **앱 명칭:** 도파 (Dopa)
- **목적:** 사용자의 무의식적인 도파민 중독 행동(숏폼 시청, 모바일 게임 등)을 절제시키고, 생산적인 루틴(독서, 운동, 코딩 등)을 장려함.
- **핵심 메커니즘:** 사용자의 행동 결과(루틴 성공/유혹 굴복)에 따라 실시간으로 캐릭터 상태가 변하는 게이미피케이션 요소 도입.
- **구동 환경:** **Local-First (클라이언트 단독 구동)**
  - 외부 백엔드 서버 및 DB 통신 없음.
  - 전량 디바이스 내부 로컬 저장소에 저장하여 비용 0원 및 오 offline 구동 보장.

---

## 2. 확정된 기술 스택 (Tech Stack)

| 레이어 | 선택 기술 | 비고 및 제약 사항 |
| :--- | :--- | :--- |
| **Cross-Platform** | React Native (Expo) | 하나의 소스코드로 iOS, Android, Web 동시 빌드 및 연동 |
| **Language** | TypeScript | 엄격한 타입 정의로 컴포넌트 간 데이터 흐름 안정성 확보 |
| **Routing** | Expo Router | 파일 기반 라우팅 시스템 적용. 앱/웹 URL 상태 동기화 (`src/app/`) |
| **State Management**| Zustand | 가볍고 직관적인 글로벌 상태 관리 |
| **Local Storage** | AsyncStorage (App) <br> LocalStorage (Web) | Zustand Persist 미들웨어를 통해 플랫폼별 자동 분기 영속성 저장 |

---

## 3. 아키텍처 및 폴더 구조 (Project Directory)

Expo Router 표준 및 확장성을 고려한 하이브리드 아키텍처 폴더 트리입니다.

```text
dopa-app/
├── App.tsx               # 라우터 진입점 및 컨텍스트 초기화
├── app.json              # Expo 앱/웹 글로벌 설정
└── src/
    ├── app/              # Expo Router 파일 기반 라우팅 디렉토리
    │   ├── _layout.tsx   # 글로벌 레이아웃 및 하단 탭 바(Tab Bar) 내비게이션 설정
    │   ├── index.tsx     # 메인 대시보드 화면 (URL: '/')
    │   └── manage.tsx    # 루틴 등록 및 편집 관리 화면 (URL: '/manage')
    ├── assets/           # 이미지 및 정적 자원 관리 디렉토리
    ├── components/       # 재사용 가능한 UI 컴포넌트
    │   ├── DopaAvatar.tsx # 상태별 캐릭터 렌더링 컴포넌트 (MVP 단계는 텍스트 대체 가능)
    │   └── ProgressBar.tsx # iOS 스타일의 정화도/오염도 표시용 게이지 바
    └── store/            # 전역 상태 관리 스토어
        └── useDopaStore.ts # 캐릭터 점수 가감 로직 및 스토리지 동기화 구현
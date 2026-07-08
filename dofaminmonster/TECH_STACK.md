# 🛠️ 기술 스택 총정리 (Technology Stack Specification)

이 문서는 **도파민 디톡스 트래커 ('도파' 키우기)** 프로젝트에 사용된 프레임워크, 라이브러리 및 주요 기술적 의사결정을 총정리한 명세서입니다.

---

## 1. 코어 플랫폼 & 언어 (Core Platform & Language)

| 기술 | 버전 | 역할 및 도입 이유 |
| :--- | :--- | :--- |
| **React Native** | `0.81.5` | 하나의 코드베이스로 iOS, Android, Web 환경을 동시에 지원하는 크로스 플랫폼 프레임워크입니다. |
| **Expo SDK** | `~54.0.0` | 네이티브 모듈 설정 및 빌드 프로세스를 단순화하며, 다양한 기기 네이티브 API(알림, 진동, 사운드 등)에 쉽게 접근할 수 있도록 채택했습니다. |
| **React** | `19.1.0` | 선언형 UI 프레임워크로, 컴포넌트 기반 아키텍처를 통한 뛰어난 재사용성과 렌더링 최적화를 제공합니다. |
| **TypeScript** | `~5.9.2` | 정적 타입 지정을 통해 런타임 에러를 방지하고, IDE 자동완성 및 코드 유지보수성을 극대화합니다. |

---

## 2. 네비게이션 & 라우팅 (Navigation & Routing)

* **Expo Router (`~6.0.24`)**
  * **파일 기반 라우팅 (File-based Routing)**: Next.js와 유사하게 `src/app` 폴더 내의 구조가 그대로 앱 내 네비게이션 경로로 매핑됩니다.
  * **레이아웃 관리**: `_layout.tsx` 파일 내에서 공유 레이아웃 및 하단 탭 내비게이션(Bottom Tab Navigation)을 일관되게 관리합니다.
  * **웹과의 동기화**: 모바일의 네이티브 내비게이션 스택과 웹 브라우저의 URL 주소창을 자동으로 양방향 동기화합니다.

---

## 3. 상태 관리 & 데이터 영속성 (State & Storage)

* **Zustand (`^5.0.14`)**
  * Flux 패턴을 기반으로 한 초경량, 직관적 상태 관리 라이브러리입니다. Redux 대비 보일러플레이트 코드가 적어 빠르고 생산성 높은 상태 관리가 가능합니다.
  * 캐릭터의 스탯(도파민, 오염도, 정화도), 루틴 목록, 로그 데이터 등 전역 상태를 싱글톤 스토어(`src/store/useDopaStore.ts`)에서 관리합니다.
* **AsyncStorage (`2.2.0`)**
  * Local-First 아키텍처에 맞게 모든 사용자 데이터(루틴, 점수, 캐릭터 상태 등)를 기기 로컬 저장소에 저장합니다.
  * **Zustand Persist Middleware**와 결합하여 상태가 변경될 때마다 비동기적으로 AsyncStorage에 자동 직렬화(Serialization)되어 저장되며, 앱이 재실행될 때 자동으로 복구(Hydration)됩니다.

---

## 4. 네이티브 피드백 & 게이미피케이션 (Native Interactions & Gamification)

어플리케이션의 사용자 몰입감과 완성도를 높이기 위해 다양한 네이티브 기기 기능을 적극적으로 활용했습니다.

* **React Native Reanimated (`~4.1.1`)**
  * UI 스레드에서 직접 구동되어 60FPS 이상의 매끄럽고 자연스러운 애니메이션을 보장합니다.
  * 진행 바(ProgressBar)의 차오르는 효과, 캐릭터 교체 시의 페이드인 효과 등에 적용되었습니다.
* **Expo Haptics (`~15.0.8`)**
  * 루틴 성공 시 가벼운 성공 진동(`Haptics.NotificationFeedbackType.Success`)을, 유혹에 굴복해 오염도가 증가할 때 강한 경고 진동(`Haptics.NotificationFeedbackType.Warning`)을 주어 촉각적 피드백을 구현했습니다.
* **Expo AV (`^16.0.8`)**
  * 루틴 체크 시 게임 이펙트 사운드(성공음/실패음)를 재생하여 앱의 재미와 청각적 피드백을 한층 더 높였습니다.
* **Expo Notifications (`~0.32.17`)**
  * 로컬 알림 예약 기능을 활용하여 사용자가 정해진 시간에 앱을 켜서 스스로를 돌아보고 디톡스를 유지하도록 리마인더 알림을 예약 및 발송합니다.

---

## 5. 스타일링 & 테마 (Styling & Design System)

* **Vanilla Stylesheet (with Custom Theme Token)**
  * 복잡한 스타일링 프레임워크 대신, React Native 표준인 `StyleSheet.create`와 `src/styles/theme.ts`에 정의된 중앙 테마 토큰을 조합하여 사용했습니다.
  * 다크 모드에 최적화된 Sleek & Premium 다크 테마를 기반으로 하며, 도파민 상태에 따른 색상 분기(정화도: HSL 기반 네온 그린, 오염도: 스파이시 마젠타/레드)를 시스템 전반에 일관되게 적용했습니다.
  * 기기별 안전 영역(Safe Area)을 깔끔하게 대응할 수 있도록 `react-native-safe-area-context`를 사용했습니다.

---

## 6. 스크립트 및 실행 환경 (Scripts & Execution)

* **패키지 매니저**: `npm`
* **개발 서버 구동 및 디버깅**:
  * `npm start`: 개발자 콘솔 구동
  * `npm run android`: 안드로이드 에뮬레이터/기기 테스트
  * `npm run ios`: iOS 시뮬레이터/기기 테스트
  * `npm run web`: 웹 브라우저 호환성 테스트

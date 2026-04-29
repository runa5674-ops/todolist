# PReel 개선 사항

작업 중 발견된 개선 아이디어, 버그, 기술 부채를 기록하는 문서.
우선순위가 낮거나 즉시 처리하기 어려운 항목을 모아둔다.

---

## UX / 카피

- [x] "나만의 링크" → "링크 주소 설정" 라벨 변경 + 도움말 추가 (2026-04-19 수정)
- [x] 열람 페이지 웹 타이틀 + Open Graph 메타태그 추가 (카카오톡/슬랙 공유 미리보기, 2026-04-19 수정)
- [x] 홈 헤더 아이콘에 "내 링크" / "설정" 라벨 추가 (2026-04-19 수정)

---

## 보안

- [ ] v2.0: 영상 비공개 토글 + Signed URL 도입 검토
  - 현재: Storage 규칙 `allow read: if true` → 직접 URL 유출 시 누구나 접근 가능
  - 개선안: 유저가 "비공개" 선택 가능, 또는 Firebase Functions 프록시 + 짧은 만료 Signed URL

---

## 기능

- [ ] 영상 썸네일 자동 생성 (업로드 시 첫 프레임 추출)
- [x] 비밀번호 찾기 (이메일 재설정) - Firebase sendPasswordResetEmail 기반 (2026-04-29 수정)
- [ ] 영상 순서 변경 (드래그 앤 드롭 또는 버튼)
- [x] 온보딩 화면 (첫 실행 시 서비스 소개) - AsyncStorage 기반 1회 표시, 3장 슬라이드 + 건너뛰기 (2026-04-23 수정)
- [ ] Google 소셜 로그인
- [ ] **v2.0 영상 자동 변환 (iPhone HEVC 호환)**: 현재 .mov 업로드 시 경고만 표시. 완전 해결은 Cloudinary/Mux 같은 서비스 도입 또는 Cloud Functions + FFmpeg 트랜스코딩 필요

---

## 버그

- [x] 웹에서 로그아웃/영상 삭제 다이얼로그 동작 안 함 (React Native Web Alert.alert 콜백 미지원) → Platform 분기로 window.confirm 사용 (2026-04-15 수정)
- [x] 웹 열람 페이지 404 → Firestore 보안 규칙이 비로그인 읽기 차단 (users/videos 읽기 공개로 변경, 2026-04-15 수정)
- [x] videos 컬렉션 복합 인덱스(userId + order) 미배포 → `firebase deploy --only firestore:indexes`로 배포 (2026-04-15 수정)
- [x] 공유 URL이 등록 안 된 preel.app 도메인 사용 → 카카오톡 크롤링 실패 → 실제 호스팅 URL(preel-643d5.web.app)로 변경 (2026-04-21 수정)
- [x] Cloud Function 크롤러 판별이 카카오톡 인앱 브라우저까지 매칭 → 일반 유저도 경량 HTML 받아 SPA 로드 실패 → scrap/bot/crawler 등 명시적 키워드만 매칭하도록 수정 (2026-04-21 수정)

---

## 기술 부채

- [ ] `expo-av` → `expo-video` + `expo-audio` 마이그레이션 (SDK 54에서 deprecated)
- [ ] web 플랫폼에서 TextInput 스타일 차이 해결 (`lineHeight` 이슈)

---

## 디자인

- [ ] OG 미리보기 이미지 1200×630 브랜드 배너 제작 (현재 1024×1024 Expo 기본 아이콘 → 카카오톡 카드에 덜 어필). 디자인 작업 단계에서 함께 개선 예정

# PReel 웹 배포 가이드

## Firebase Hosting 배포

### 1. 웹 빌드
```bash
npm run build:web
```
→ `dist/` 폴더에 정적 파일 생성

### 2. 배포
```bash
npm run deploy:web
```
→ 빌드 + Firebase Hosting 배포 한번에 실행

### 3. 배포 URL
- 기본 URL: https://preel-643d5.web.app
- 또는: https://preel-643d5.firebaseapp.com

### 4. 커스텀 도메인 (향후)
Firebase 콘솔 → Hosting → 도메인 추가에서 `preel.app` 연결

## 배포 전 체크리스트
- [ ] Firestore/Storage 보안 규칙 배포됨
- [ ] `.env` 환경변수가 빌드에 포함됨 (EXPO_PUBLIC_* 접두사 필수)
- [ ] 테스트 유저의 linkId로 프로필 페이지 접근 확인

## 주의사항
- 웹 빌드는 `.env`의 EXPO_PUBLIC_* 변수만 포함됨
- `dist/` 폴더는 `.gitignore`에 이미 포함되어 있음

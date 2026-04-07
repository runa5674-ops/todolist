# 앱 배포 가이드 — "오늘 뭐 먹지?"

## 전체 흐름

```
우리 코드 (로컬)
    ↓  업로드
Expo 클라우드 서버 (EAS)
    ↓  빌드
앱 파일 생성
    ↓  제출
앱스토어 / 플레이스토어에 등록
```

---

## 1단계: EAS 계정 설정

### Expo 계정 생성
1. https://expo.dev 접속
2. 회원가입 (무료)

### EAS CLI 설치
```bash
npm install -g eas-cli
eas login
```

---

## 2단계: 빌드 설정

### eas.json 생성
```bash
eas build:configure
```

### eas.json 예시
```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {
      "android": { "buildType": "app-bundle" },
      "ios": { "buildType": "archive" }
    }
  }
}
```

---

## 3단계: 빌드 실행

### Android 빌드
```bash
# 테스트용 (APK - 직접 설치 가능)
eas build --platform android --profile preview

# 스토어 제출용 (AAB)
eas build --platform android --profile production
```

### iOS 빌드
```bash
# Apple Developer 계정 필요 ($99/년)
eas build --platform ios --profile production
```

### 빌드 상태 확인
- https://expo.dev 대시보드에서 확인
- 빌드 시간: 약 10~20분

---

## 4단계: 테스트

### Android
- 빌드 완료 후 APK 다운로드 링크 제공
- 폰에 직접 설치해서 테스트

### iOS
- TestFlight를 통해 테스트
- Apple Developer 계정 필요

---

## 5단계: 스토어 제출

### Google Play Store

| 항목 | 내용 |
|------|------|
| 개발자 계정 | https://play.google.com/console |
| 비용 | $25 (약 3만원, 1회 결제) |
| 필요 서류 | 신분증 (본인 인증) |
| 심사 기간 | 1~3일 |
| 계정 유형 | 개인 개발자 (사업자등록증 불필요) |

#### 등록 순서
1. Google Play Console 접속 → 개발자 계정 생성
2. $25 결제
3. 본인 인증 (신분증)
4. 새 앱 만들기
5. 앱 정보 입력 (이름, 설명, 스크린샷, 아이콘)
6. AAB 파일 업로드 (EAS 빌드 결과물)
7. 콘텐츠 등급 설문 작성
8. 가격 및 배포 국가 선택
9. 심사 제출

#### 필요한 에셋
- 앱 아이콘: 512 x 512 px
- 기능 그래픽: 1024 x 500 px
- 스크린샷: 최소 2장 (폰 화면 캡처)
- 앱 설명: 짧은 설명 (80자) + 긴 설명 (4000자)

### Apple App Store

| 항목 | 내용 |
|------|------|
| 개발자 계정 | https://developer.apple.com |
| 비용 | $99/년 (약 13만원) |
| 필요 서류 | 없음 (개인) / D-U-N-S 번호 (조직) |
| 심사 기간 | 1~7일 |

#### 등록 순서
1. Apple Developer Program 가입
2. $99/년 결제
3. App Store Connect에서 새 앱 생성
4. 앱 정보 입력
5. IPA 파일 업로드 (EAS 빌드 결과물)
6. 심사 제출

---

## 비용 요약

| 항목 | 비용 | 비고 |
|------|------|------|
| EAS Build | 무료 | 월 30회 빌드 |
| Google Play | $25 (1회) | 개인 개발자 |
| Apple App Store | $99/년 | 선택사항 |
| Firebase Blaze | 무료 범위 내 | 개발 단계 무과금 |
| Gemini API | 무료 범위 내 | 일 500회 요청 |

---

## 추천 배포 순서

1. **Android 먼저** — 비용 저렴, 심사 빠름
2. **iOS 나중에** — Apple Developer 계정 준비 후

---

## 배포 후 업데이트

### OTA (Over-the-Air) 업데이트
```bash
# 코드만 변경된 경우 (스토어 심사 없이 즉시 반영)
eas update --branch production --message "버그 수정"
```

### 네이티브 변경 시
```bash
# 새 패키지 추가 등 네이티브 변경 시 재빌드 필요
eas build --platform android --profile production
```

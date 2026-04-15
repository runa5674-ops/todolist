# Expo Setup SKILL - PReel 프로젝트 전용

## 개요
PReel은 Expo (React Native 기반)로 개발된다.
iOS / Android 앱과 웹 열람 페이지를 하나의 코드베이스로 관리한다.

---

## 프로젝트 생성
```bash
npx create-expo-app PReel --template blank-typescript
cd PReel
```

---

## 폴더 구조
```
PReel/
├── CLAUDE.md                        ← 프로젝트 전체 설명서
├── .claude/
│   └── skills/                      ← SKILL 파일 모음
│       ├── firebase.md
│       ├── video-upload.md
│       └── expo-setup.md
├── .env                             ← 환경변수 (gitignore 필수)
├── app.json                         ← Expo 앱 설정
├── app/                             ← 화면 파일 (Expo Router 사용)
│   ├── _layout.tsx                  ← 전체 레이아웃 (네비게이션 설정)
│   ├── index.tsx                    ← 온보딩 화면
│   ├── (auth)/                      ← 로그인/회원가입 관련 화면
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (app)/                       ← 로그인 후 화면
│   │   ├── home.tsx                 ← 홈 (내 영상 목록)
│   │   ├── upload.tsx               ← 영상 업로드
│   │   ├── link.tsx                 ← 내 링크 페이지
│   │   └── settings.tsx             ← 설정
│   └── profile/
│       └── [linkId].tsx             ← 웹 열람 페이지 (동적 라우트)
├── src/
│   ├── config/
│   │   └── firebase.ts              ← Firebase 초기화
│   ├── components/                  ← 재사용 가능한 UI 컴포넌트
│   ├── hooks/                       ← 커스텀 훅
│   └── utils/                       ← 유틸리티 함수
└── assets/                          ← 이미지, 폰트 등 정적 파일
```

---

## 필수 패키지 설치
```bash
# 네비게이션 (Expo Router)
npx expo install expo-router

# Firebase
npx expo install firebase
npx expo install @react-native-async-storage/async-storage

# 영상 관련
npx expo install expo-image-picker
npx expo install expo-av
npx expo install expo-file-system

# 클립보드 (링크 복사 기능)
npx expo install expo-clipboard
```

---

## app.json 설정
```json
{
  "expo": {
    "name": "PReel",
    "slug": "preel",
    "scheme": "preel",
    "version": "1.0.0",
    "platforms": ["ios", "android", "web"],
    "plugins": [
      "expo-router",
      [
        "expo-image-picker",
        {
          "photosPermission": "PReel이 영상을 업로드하기 위해 갤러리에 접근합니다.",
          "cameraPermission": "PReel이 영상을 촬영하기 위해 카메라에 접근합니다."
        }
      ]
    ]
  }
}
```

---

## Expo Router 네비게이션 구조

```typescript
// app/_layout.tsx
// 로그인 상태에 따라 화면 분기

import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/config/firebase';

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // 로그인 상태 변화 감지
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      // 로그인 안 된 상태 → 로그인 화면으로
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // 로그인 된 상태 → 홈 화면으로
      router.replace('/(app)/home');
    }
  }, [user, loading, segments]);

  if (loading) return null;

  return <Slot />;
}
```

---

## 환경변수 사용 규칙
- Expo에서 환경변수는 `EXPO_PUBLIC_` 접두사를 붙여야 앱에서 접근 가능
- `.env` 파일은 반드시 `.gitignore`에 추가
- `process.env.EXPO_PUBLIC_변수명` 형태로 접근

---

## 코드 작성 규칙
- 모든 파일은 TypeScript (.tsx / .ts) 로 작성
- 함수형 컴포넌트만 사용 (클래스형 컴포넌트 금지)
- 스타일은 StyleSheet.create() 사용 (인라인 스타일 지양)
- 파일명: 컴포넌트는 PascalCase, 유틸/훅은 camelCase
- 핵심 로직마다 한국어 주석 작성

## 주의사항
- 웹 열람 페이지(profile/[linkId].tsx)는 앱 설치 없이 브라우저에서 접근 가능해야 함
- 앱 전용 기능(카메라 등)은 웹에서 실행 시 에러 처리 필요
- Firebase 초기화는 반드시 src/config/firebase.ts 한 곳에서만 수행

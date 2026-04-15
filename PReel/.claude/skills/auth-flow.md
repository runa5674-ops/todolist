# Auth Flow SKILL - PReel 프로젝트 전용

## 개요
PReel의 인증 플로우는 온보딩 → 로그인/회원가입 → 프로필 작성 순서로 진행된다.
이메일 로그인과 Google 소셜 로그인을 지원한다.

---

## 화면 흐름

```
[앱 실행]
    │
    ├─ 첫 실행 → 온보딩 화면 (1회만)
    │                │
    │                └─ 완료 → 로그인 화면
    │
    ├─ 로그인 안 됨 → 로그인 화면
    │                    ├─ 이메일 로그인
    │                    ├─ Google 소셜 로그인
    │                    └─ 회원가입으로 이동
    │
    └─ 로그인 됨
         ├─ 프로필 미작성 → 프로필 작성 화면
         └─ 프로필 작성 완료 → 홈 화면
```

---

## 온보딩 (첫 실행 1회만 표시)

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = 'preel_onboarding_completed';

// 온보딩 완료 여부 확인
const checkOnboardingCompleted = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem(ONBOARDING_KEY);
  return value === 'true';
};

// 온보딩 완료 처리
const completeOnboarding = async (): Promise<void> => {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
};
```

### 온보딩 화면 구성
- 2~3장의 스와이프 슬라이드
- 슬라이드 내용: 서비스 소개 → 영상 PR 설명 → 링크 공유 설명
- 마지막 슬라이드에 "시작하기" 버튼 → 로그인 화면으로 이동

---

## 이메일 회원가입

```typescript
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/config/firebase';

type SignUpResult = {
  success: boolean;
  userId?: string;
  error?: string;
};

const signUpWithEmail = async (
  email: string,
  password: string
): Promise<SignUpResult> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    // Firebase Auth 에러 코드별 한국어 메시지
    const errorMessages: Record<string, string> = {
      'auth/email-already-in-use': '이미 가입된 이메일입니다.',
      'auth/invalid-email': '올바른 이메일 형식이 아닙니다.',
      'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
    };
    const message = errorMessages[error.code] || '회원가입에 실패했습니다.';
    return { success: false, error: message };
  }
};
```

---

## 이메일 로그인

```typescript
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/config/firebase';

type SignInResult = {
  success: boolean;
  userId?: string;
  error?: string;
};

const signInWithEmail = async (
  email: string,
  password: string
): Promise<SignInResult> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    // Firebase Auth 에러 코드별 한국어 메시지
    const errorMessages: Record<string, string> = {
      'auth/user-not-found': '등록되지 않은 이메일입니다.',
      'auth/wrong-password': '비밀번호가 올바르지 않습니다.',
      'auth/invalid-email': '올바른 이메일 형식이 아닙니다.',
      'auth/too-many-requests': '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.',
      'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
    };
    const message = errorMessages[error.code] || '로그인에 실패했습니다.';
    return { success: false, error: message };
  }
};
```

---

## Google 소셜 로그인

```bash
# 필요 패키지
npx expo install expo-auth-session expo-crypto expo-web-browser
```

```typescript
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '@/config/firebase';

// 웹 브라우저 세션 완료 처리 (Android용)
WebBrowser.maybeCompleteAuthSession();

// Google 로그인 훅 사용법
const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    // Firebase 콘솔 → Authentication → Google 제공업체에서 확인
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  const signInWithGoogle = async (): Promise<SignInResult> => {
    try {
      const result = await promptAsync();

      if (result.type !== 'success') {
        return { success: false, error: 'Google 로그인이 취소되었습니다.' };
      }

      // Google ID 토큰으로 Firebase 인증
      const { id_token } = result.params;
      const credential = GoogleAuthProvider.credential(id_token);
      const userCredential = await signInWithCredential(auth, credential);

      return { success: true, userId: userCredential.user.uid };
    } catch (error) {
      return { success: false, error: 'Google 로그인에 실패했습니다.' };
    }
  };

  return { signInWithGoogle, isReady: !!request };
};
```

### Google 로그인 환경변수
```bash
# .env에 추가
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=여기에_입력
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=여기에_입력
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=여기에_입력
```

---

## 입력값 유효성 검사

```typescript
// 이메일 형식 검사
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// 비밀번호 검사 (최소 6자)
const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

// 회원가입 폼 전체 유효성 검사
type ValidationErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

const validateSignUpForm = (
  email: string,
  password: string,
  confirmPassword: string
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!email) {
    errors.email = '이메일을 입력해주세요.';
  } else if (!isValidEmail(email)) {
    errors.email = '올바른 이메일 형식이 아닙니다.';
  }

  if (!password) {
    errors.password = '비밀번호를 입력해주세요.';
  } else if (!isValidPassword(password)) {
    errors.password = '비밀번호는 6자 이상이어야 합니다.';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = '비밀번호가 일치하지 않습니다.';
  }

  return errors;
};
```

---

## 로그인 상태 기반 화면 분기

```typescript
// app/_layout.tsx에서 사용
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

// 프로필 작성 완료 여부 확인
const checkProfileCompleted = async (userId: string): Promise<boolean> => {
  const docSnap = await getDoc(doc(db, 'users', userId));
  return docSnap.exists();
};

// 분기 로직
// 1. 로그인 안 됨 → /(auth)/login
// 2. 로그인 됨 + 프로필 미작성 → /(auth)/profile-setup
// 3. 로그인 됨 + 프로필 작성 완료 → /(app)/home
```

---

## 로그아웃

```typescript
import { signOut } from 'firebase/auth';
import { auth } from '@/config/firebase';

const logOut = async (): Promise<void> => {
  await signOut(auth);
  // onAuthStateChanged가 자동으로 감지하여 로그인 화면으로 이동
};
```

---

## 주의사항
- 회원가입 성공 후 바로 프로필 작성 화면으로 이동해야 함
- Google 로그인 시에도 첫 로그인이면 프로필 작성 화면으로 이동
- 온보딩은 AsyncStorage에 저장하므로 앱 삭제 시 초기화됨
- Firebase Auth 에러 코드는 반드시 한국어 메시지로 변환하여 표시
- 비밀번호 찾기(resetPassword)는 MVP에서 제외, v2.0에서 검토

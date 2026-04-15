# Firebase SKILL - PReel 프로젝트 전용

## 개요
PReel의 백엔드는 Firebase로 구성된다.
Firebase Auth (인증), Firestore (데이터베이스), Storage (영상 파일) 세 가지를 사용한다.

---

## 사용 패키지
```bash
npx expo install firebase
npx expo install @react-native-async-storage/async-storage
```

---

## Firebase 초기화

```typescript
// src/config/firebase.ts

import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Firebase 앱 초기화
const app = initializeApp(firebaseConfig);

// Auth: React Native에서는 AsyncStorage로 로그인 상태 유지
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Firestore: 텍스트 데이터 저장
export const db = getFirestore(app);

// Storage: 영상 파일 저장
export const storage = getStorage(app);
```

---

## 환경변수 설정
Firebase API 키는 절대 코드에 직접 넣지 않는다.
프로젝트 루트에 `.env` 파일을 만들어 관리한다.

```bash
# .env
EXPO_PUBLIC_FIREBASE_API_KEY=여기에_입력
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=여기에_입력
EXPO_PUBLIC_FIREBASE_PROJECT_ID=여기에_입력
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=여기에_입력
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=여기에_입력
EXPO_PUBLIC_FIREBASE_APP_ID=여기에_입력
```

> `.env` 파일은 반드시 `.gitignore`에 추가해야 한다.

---

## Firebase Auth (인증)

### 이메일 회원가입
```typescript
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/config/firebase';

const signUp = async (email: string, password: string) => {
  // 회원가입 후 자동으로 로그인 상태가 됨
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};
```

### 이메일 로그인
```typescript
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/config/firebase';

const signIn = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};
```

### 로그아웃
```typescript
import { signOut } from 'firebase/auth';
import { auth } from '@/config/firebase';

const logOut = async () => {
  await signOut(auth);
};
```

### 로그인 상태 감지
```typescript
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';

// 앱 시작 시 로그인 상태 확인
onAuthStateChanged(auth, (user) => {
  if (user) {
    // 로그인 상태
    console.log('로그인된 유저:', user.uid);
  } else {
    // 로그아웃 상태
    console.log('로그아웃 상태');
  }
});
```

---

## Firestore (데이터베이스)

### 데이터 구조
```
users/
└── {userId}/
      ├── name: string
      ├── headline: string
      ├── jobCategory: string
      ├── profileLink: string
      ├── linkId: string
      ├── videoCount: number        ← 최대 3개 제한
      └── createdAt: Timestamp

videos/
└── {videoId}/
      ├── userId: string
      ├── title: string
      ├── videoUrl: string
      ├── thumbnailUrl: string
      ├── duration: number          ← 최대 180초 제한
      ├── fileSize: number          ← 최대 100MB 제한
      ├── order: number
      └── createdAt: Timestamp
```

### 유저 정보 저장
```typescript
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';

const saveUserProfile = async (
  userId: string,
  name: string,
  headline: string,
  jobCategory: string,
  linkId: string
) => {
  await setDoc(doc(db, 'users', userId), {
    name,
    headline,
    jobCategory,
    linkId,
    profileLink: `preel.app/${linkId}`,
    videoCount: 0,                   // 영상 개수 초기값
    createdAt: serverTimestamp(),    // 서버 시간 기준으로 저장
  });
};
```

### 유저 정보 조회
```typescript
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

const getUserProfile = async (userId: string) => {
  const docRef = doc(db, 'users', userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data();
  }
  return null;
};
```

### linkId 중복 체크
```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';

const checkLinkIdAvailable = async (linkId: string): Promise<boolean> => {
  const q = query(
    collection(db, 'users'),
    where('linkId', '==', linkId)   // linkId가 같은 유저가 있는지 확인
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.empty;       // 없으면 true (사용 가능)
};
```

### 영상 정보 저장
```typescript
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/config/firebase';

const saveVideoInfo = async (
  userId: string,
  title: string,
  videoUrl: string,
  thumbnailUrl: string,
  duration: number,
  fileSize: number,
  order: number
) => {
  // videos 컬렉션에 영상 정보 저장
  const videoRef = await addDoc(collection(db, 'videos'), {
    userId,
    title,
    videoUrl,
    thumbnailUrl,
    duration,
    fileSize,
    order,
    createdAt: serverTimestamp(),
  });

  // 유저의 videoCount 1 증가
  await updateDoc(doc(db, 'users', userId), {
    videoCount: increment(1),
  });

  return videoRef.id;
};
```

### 유저의 영상 목록 조회
```typescript
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';

const getUserVideos = async (userId: string) => {
  const q = query(
    collection(db, 'videos'),
    where('userId', '==', userId),
    orderBy('order', 'asc')         // order 순서대로 정렬
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};
```

---

## Firebase Storage (영상 파일)

### 영상 업로드
```typescript
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/config/firebase';

const uploadVideo = async (
  userId: string,
  videoId: string,
  fileUri: string,
  onProgress: (progress: number) => void  // 업로드 진행률 콜백
) => {
  // 파일 URI를 Blob으로 변환
  const response = await fetch(fileUri);
  const blob = await response.blob();

  // Storage 경로: videos/{userId}/{videoId}.mp4
  const storageRef = ref(storage, `videos/${userId}/${videoId}.mp4`);

  return new Promise<string>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, blob);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        // 업로드 진행률 계산 (0~100)
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress(progress);
      },
      (error) => reject(error),
      async () => {
        // 업로드 완료 후 다운로드 URL 반환
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadUrl);
      }
    );
  });
};
```

---

## 제한 정책 (반드시 준수)
```
영상 개수: users/{userId}.videoCount >= 3 이면 업로드 차단
영상 길이: duration > 180 (초) 이면 업로드 차단
영상 용량: fileSize > 104857600 (100MB = 100 * 1024 * 1024) 이면 업로드 차단
```

## 주의사항
- Firebase 설정값은 절대 하드코딩 금지, 반드시 환경변수 사용
- Firestore 쿼리 시 복합 인덱스가 필요한 경우 Firebase 콘솔에서 인덱스 생성 필요
- Storage 업로드 시 반드시 진행률(progress)을 UI에 표시해야 사용자 경험이 좋음

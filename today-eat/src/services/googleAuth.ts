import { Platform } from 'react-native';
import {
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

// Google 로그인 (웹: signInWithPopup)
export async function signInWithGoogle() {
  if (Platform.OS === 'web') {
    return signInWithGoogleWeb();
  }
  // 모바일은 추후 expo-auth-session으로 구현
  throw new Error('모바일 Google 로그인은 준비 중입니다.');
}

// 웹 Google 로그인
async function signInWithGoogleWeb() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  // Firestore에 유저 프로필이 없으면 생성
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  if (!userDoc.exists()) {
    await setDoc(doc(db, 'users', user.uid), {
      displayName: user.displayName || user.email?.split('@')[0] || '사용자',
      preferences: {
        favorites: [],
        allergies: [],
        dietaryRestrictions: [],
        spicyLevel: 3,
      },
      createdAt: serverTimestamp(),
    });
  }

  return user;
}

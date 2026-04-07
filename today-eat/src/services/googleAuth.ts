import { Platform } from 'react-native';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

// 모바일에서 브라우저 세션 완료 처리
WebBrowser.maybeCompleteAuthSession();

// Google OAuth 클라이언트 ID
const GOOGLE_CLIENT_ID = '222750112065-pj6mnnqi9dve6r2v4rjit49d08rngpdp.apps.googleusercontent.com';

// Google 로그인 (플랫폼별 분기)
export async function signInWithGoogle() {
  if (Platform.OS === 'web') {
    return signInWithGoogleWeb();
  }
  return signInWithGoogleMobile();
}

// 웹 Google 로그인
async function signInWithGoogleWeb() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  await ensureUserProfile(result.user);
  return result.user;
}

// 모바일 Google 로그인 (expo-auth-session)
async function signInWithGoogleMobile() {
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'today-eat',
  });

  const discovery = {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
  };

  const request = new AuthSession.AuthRequest({
    clientId: GOOGLE_CLIENT_ID,
    scopes: ['openid', 'profile', 'email'],
    redirectUri,
    responseType: AuthSession.ResponseType.IdToken,
  });

  const result = await request.promptAsync(discovery);

  if (result.type !== 'success' || !result.params.id_token) {
    throw new Error('Google 로그인이 취소되었습니다.');
  }

  // Firebase에 인증
  const credential = GoogleAuthProvider.credential(result.params.id_token);
  const firebaseResult = await signInWithCredential(auth, credential);
  await ensureUserProfile(firebaseResult.user);
  return firebaseResult.user;
}

// Firestore 유저 프로필 자동 생성
async function ensureUserProfile(user: any) {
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
}

import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  User,
} from 'firebase/auth';
import { auth } from '@/config/firebase';

// 인증 결과 타입
type AuthResult = {
  success: boolean;
  userId?: string;
  error?: string;
};

// Firebase Auth 에러 코드 → 한국어 메시지
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': '이미 가입된 이메일입니다.',
  'auth/invalid-email': '올바른 이메일 형식이 아닙니다.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
  'auth/user-not-found': '등록되지 않은 이메일입니다.',
  'auth/wrong-password': '비밀번호가 올바르지 않습니다.',
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/too-many-requests': '시도 횟수가 너무 많습니다. 잠시 후 다시 시도해주세요.',
  'auth/network-request-failed': '네트워크 연결을 확인해주세요.',
};

// Firebase 에러에서 한국어 메시지 추출
const getErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: string }).code;
    return AUTH_ERROR_MESSAGES[code] || '오류가 발생했습니다.';
  }
  return '오류가 발생했습니다.';
};

export default function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 로그인 상태 변화 감지
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // 이메일 회원가입
  const signUp = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return { success: true, userId: userCredential.user.uid };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  };

  // 이메일 로그인
  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, userId: userCredential.user.uid };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  };

  // 로그아웃
  const logOut = async (): Promise<void> => {
    await signOut(auth);
  };

  // 비밀번호 재설정 이메일 발송
  // 왜 success/error만 반환하는지: Firebase가 이메일 발송 자체만 책임지고,
  // 실제 비밀번호 변경은 사용자가 이메일 링크 클릭 → Firebase 기본 페이지에서 처리.
  // 앱은 발송 성공/실패만 알면 됨.
  const resetPassword = async (email: string): Promise<AuthResult> => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  };

  return { user, loading, signUp, signIn, logOut, resetPassword };
}

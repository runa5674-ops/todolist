import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import useAuth from '@/hooks/useAuth';

export default function RootLayout() {
  // 아이콘 폰트 로드 (웹에서 Ionicons 렌더링 이슈 해결)
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });

  const { user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const [checkingProfile, setCheckingProfile] = useState(false);

  // 로그인 상태 + 프로필 작성 여부에 따라 화면 분기
  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inViewerGroup = segments[0] === '(viewer)';

    // (viewer) 그룹(웹 열람 페이지)은 인증 체크에서 완전히 제외
    // 열람자는 로그인 없이 /{linkId} 경로로 접근 가능해야 함
    if (inViewerGroup) return;

    if (!user && !inAuthGroup) {
      // 로그인 안 됨 → 로그인 화면으로
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // 로그인 됨 → 프로필 작성 여부 확인 후 분기
      checkProfileAndRedirect(user.uid);
    }
  }, [user, loading, segments]);

  // Firestore에서 프로필 존재 여부 확인
  const checkProfileAndRedirect = async (userId: string) => {
    setCheckingProfile(true);
    try {
      const docSnap = await getDoc(doc(db, 'users', userId));
      if (docSnap.exists()) {
        // 프로필 있음 → 홈으로
        router.replace('/(app)/home');
      } else {
        // 프로필 없음 → 프로필 작성으로
        router.replace('/(app)/profile-setup');
      }
    } catch {
      // 에러 시 홈으로 이동
      router.replace('/(app)/home');
    } finally {
      setCheckingProfile(false);
    }
  };

  // 로딩 중에는 빈 화면 (폰트 포함)
  if (loading || checkingProfile || !fontsLoaded) return null;

  return <Slot />;
}
